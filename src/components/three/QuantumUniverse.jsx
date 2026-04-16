import { useEffect, useRef } from 'react'

export default function QuantumUniverse() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) {
      fallback2D(canvas)
      return
    }

    let W = window.innerWidth, H = window.innerHeight
    let mouseX = 0.5, mouseY = 0.5
    let scrollY = 0
    let animId

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight
      canvas.width = W; canvas.height = H
      gl.viewport(0, 0, W, H)
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', e => { mouseX = e.clientX / W; mouseY = e.clientY / H })
    window.addEventListener('scroll', () => { scrollY = window.scrollY })

    const vsrc = `
      attribute vec2 a_pos;
      attribute float a_size;
      attribute vec3 a_color;
      attribute float a_phase;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_scroll;
      uniform vec2 u_res;
      varying vec3 v_color;
      varying float v_alpha;
      void main() {
        float parallax = a_phase * 0.0003 * u_scroll;
        vec2 pos = a_pos;
        pos.y -= parallax;
        vec2 toMouse = pos - (u_mouse * 2.0 - 1.0);
        float dist = length(toMouse);
        if (dist < 0.3) {
          pos += normalize(toMouse) * (0.3 - dist) * 0.08;
        }
        pos.y += sin(u_time * 0.4 + a_phase * 6.28) * 0.012;
        pos.x += cos(u_time * 0.3 + a_phase * 6.28) * 0.006;
        gl_Position = vec4(pos, 0.0, 1.0);
        
        gl_PointSize = (a_size * (u_res.y / 600.0)) * (1.0 + 0.2 * sin(u_time + a_phase * 10.0));
        v_color = a_color;
        // Boosted base alpha to punch through the colorful background
        v_alpha = 0.5 + 0.5 * sin(u_time * 0.8 + a_phase * 6.28); 
      }
    `

    const fsrc = `
      precision mediump float;
      varying vec3 v_color;
      varying float v_alpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        
        float glow = 1.0 - smoothstep(0.0, 0.5, d);
        glow = pow(glow, 1.5); // Softer power for a wider spread of light
        
        // Linear gradient logic - pushes to absolute white at the very top for high realism
        vec3 topColor = min(v_color + 0.8, vec3(1.0)); 
        vec3 bottomColor = v_color * 0.6;              
        vec3 gradColor = mix(topColor, bottomColor, gl_PointCoord.y);

        gl_FragColor = vec4(gradColor, v_alpha * glow);
      }
    `

    const compile = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); return s
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsrc))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsrc))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const N = 300 
    const pos    = new Float32Array(N * 2)
    const sizes  = new Float32Array(N)
    const colors = new Float32Array(N * 3)
    const phases = new Float32Array(N)

    // Vibrant Palette without black contrast
    const palette = [
      [0.0, 0.97, 1.0],   // bright cyan
      [1.0, 0.0, 0.5],    // neon pink/magenta
      [0.69, 0.15, 1.0],  // vivid violet
      [0.26, 0.38, 0.93], // electric blue
    ]

    for (let i = 0; i < N; i++) {
      pos[i*2]   = (Math.random() * 2 - 1)
      pos[i*2+1] = (Math.random() * 2 - 1)
      sizes[i]   = 3.0 + Math.random() * 5.0 
      phases[i]  = Math.random()
      const c = palette[Math.floor(Math.random() * palette.length)]
      colors[i*3] = c[0]; colors[i*3+1] = c[1]; colors[i*3+2] = c[2]
    }

    const mkBuf = (data, attr, size) => {
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(prog, attr)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
    }
    mkBuf(pos, 'a_pos', 2)
    mkBuf(sizes, 'a_size', 1)
    mkBuf(colors, 'a_color', 3)
    mkBuf(phases, 'a_phase', 1)

    const uMouse  = gl.getUniformLocation(prog, 'u_mouse')
    const uTime   = gl.getUniformLocation(prog, 'u_time')
    const uScroll = gl.getUniformLocation(prog, 'u_scroll')
    const uRes    = gl.getUniformLocation(prog, 'u_res')

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)  

    const t0 = performance.now()
    const draw = () => {
      const t = (performance.now() - t0) / 1000
      gl.clearColor(0, 0, 0, 0) 
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uMouse, mouseX, 1 - mouseY)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uScroll, scrollY)
      gl.uniform2f(uRes, W, H)
      gl.drawArrays(gl.POINTS, 0, N)
      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 0,
        opacity: 0.95, 
      }}
    />
  )
}

function fallback2D(canvas) {
  const ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth; canvas.height = window.innerHeight
  
  const colors = [
    { top: 'rgba(100,250,255,', bottom: 'rgba(0,180,255,' },
    { top: 'rgba(255,100,200,', bottom: 'rgba(200,0,100,' },
    { top: 'rgba(200,100,255,', bottom: 'rgba(120,20,255,' }
  ]

  const pts = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    r: Math.random() * 4.0 + 1.5,
    s: Math.random() * 0.3 + 0.05,
    phase: Math.random() * Math.PI * 2,
    c: colors[Math.floor(Math.random()*3)],
  }))
  let af
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    pts.forEach(p => {
      const a = 0.4 + 0.6 * (Math.sin(Date.now() * p.s * 0.001 + p.phase) * 0.5 + 0.5)
      
      const g = ctx.createLinearGradient(p.x, p.y - p.r * 2, p.x, p.y + p.r * 2)
      g.addColorStop(0, p.c.top + a + ')')
      g.addColorStop(1, p.c.bottom + '0)')
      
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2)
      ctx.fillStyle = g; ctx.fill()
    })
    af = requestAnimationFrame(draw)
  }
  draw()
}