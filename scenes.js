'use strict'
// All scenes use a 720-unit wide stage. The still illustration stays underneath
// until its first frame is ready, and is the only layer in reduced-motion mode.
;(() => {
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return
  const {sin,cos,PI,abs,min,max,pow,sqrt,atan2,floor} = Math
  const tau = PI*2
  const range = n => Array.from({length:n},(_,i)=>i)
  const sat = x => min(1,max(0,x))
  const phase = (x,d) => ((x%d)+d)%d
  const step = (a,b,x) => { const k=sat((x-a)/(b-a)); return k*k*(3-2*k) }
  const wave = (x,a,b,c,d) => step(a,b,x)*(1-step(c,d,x))
  const seed = n => phase(sin(n*215.413+15.7)*49234.522,1)
  const particles = range(115).map(i=>[seed(i),seed(i+154),seed(i+262),seed(i+386)])
  function oval(g,x,y,rx,ry,color,stroke,width=1) {
    g.beginPath()
    g.ellipse(x,y,rx,ry,0,0,tau)
    paint(g,color,stroke,width)
  }
  function paint(g,fill,line,width) {
    if (fill) {g.fillStyle=fill; g.fill()}
    if (line) {g.strokeStyle=line; g.lineWidth=width; g.stroke()}
  }
  function shape(g,pts,fill,line,width=1) {
    g.beginPath()
    g.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1])
    if(fill) g.closePath()
    paint(g,fill,line,width)
  }
  function ramp(g,x,y,u,v,colors){
    const gr=g.createLinearGradient(x,y,u,v)
    colors.forEach((color,i)=>gr.addColorStop(i/(colors.length-1),color))
    return gr
  }
  function glint(g,x,y,size,color='#fff') {
    if (size<.4) return
    const r=size*.22
    shape(g,[x,y-size,x+r,y-r,x+size,y,x+r,y+r,x,y+size,x-r,y+r,x-size,y,x-r,y-r],color)
  }
  function glow(g,x,y,r,rgb,opacity) {
    const c=g.createRadialGradient(x,y,0,x,y,r)
    c.addColorStop(0,'rgba('+rgb+','+opacity+')')
    c.addColorStop(1,'rgba('+rgb+',0)')
    g.fillStyle=c
    g.fillRect(x-r,y-r,r*2,r*2)
  }

  // The flank follows a curved spine. Fins attach at fixed stations on it;
  // caudal flexion increases towards the peduncle and lags behind the trunk.
  const scales = range(128).map(i => {
    const u=.24 + (i%16)*.042 + (floor(i/16)%2)*.021
    const v=(floor(i/16)-4)*.19
    return [u,v,seed(670+i)]
  })
  function trout(g,time,curve) {
    const beat=time*8.2, whip=sin(beat-1.5)
    const spine=u => curve*(2*u-1)**2 - 4 + 12*u*u*sin(beat-5*u)
    const depth=u => 30*pow(max(0,sin(PI*pow(u,.82))),.78)*(.99-.31*u)+7*u
    const X=u=>100-u*200
    function fin(u,d,reach,rise,width) {
      g.save()
      g.translate(X(u),spine(u)+d*(depth(u)-4))
      g.rotate(.07*sin(beat-3*u))
      const tipX=-reach,tipY=rise*d
      const red=ramp(g,0,0,tipX,tipY,['#852708','#ef5005','#ffa817','#ffe890'])
      g.beginPath()
      g.moveTo(0,0)
      g.quadraticCurveTo(tipX*.57,tipY*.8,tipX,tipY)
      g.quadraticCurveTo(tipX+width*.06,tipY*.49,-width,-4*d)
      g.closePath();paint(g,red,'#fff2c1',1.9)
      for (let k=1;k<6;k++){
        const f=k/6
        shape(g,[-width*f,0,tipX+(reach-width)*f,tipY*(1-f*.91)],null,'#ffdf70',.95)
      }
      g.restore()
    }
    fin(.39,-1,46,27,53)
    fin(.59,1,39,24,22)
    fin(.77,1,25,14,17)
    fin(.83,-1,14,10,12)
    g.save()
    g.translate(-94,spine(.98))
    g.rotate(-.24*whip-curve*.014)
    const tail=ramp(g,-58,0,3,0,['#ffdc65','#ff7a0c','#d53a04','#6c210f'])
    g.beginPath()
    g.moveTo(3,-8); g.quadraticCurveTo(-25,-31,-56,-37)
    g.quadraticCurveTo(-35,-2,-59,36)
    g.quadraticCurveTo(-33,33,4,8);g.closePath()
    paint(g,tail,'#fff0be',2.6)
    for(let i=-7;i<=7;i++) {
      const e=i/7
      shape(g,[0,e*7,-23,e*19,-43-11*e*e,e*34],null,i%2?'#ffc443':'#ad3b00',1.25)
    }
    g.restore()
    g.beginPath()
    for(let d of [-1,1]){
      for(let i=0;i<=38;i++){
        const u=d<0?i/38:1-i/38
        g.lineTo(X(u),spine(u)+d*depth(u))
      }
    }
    g.closePath()
    const skin=ramp(g,0,-36,0,31,['#662208','#b5310c','#ef6205','#ff951a','#ffd571','#c0d2d5','#ffffed','#fff2c8'])
    paint(g,skin,'#fff4db',3.1)
    g.save()
    g.clip()
    // The back stripe, reflected light and lateral line bend with the fish.
    for (const [v,col,w] of [[-.79,'#862506',8],[-.93,'#ffda65',2.7],[.12,'#fffac4',1.5],[.8,'#8d8390',1.2]]){
      g.beginPath()
      for(let j=0;j<=40;j++){
        const u=j/40
        g.lineTo(X(u),spine(u)+v*depth(u))
      }
      paint(g,null,col,w)
    }
    for (const [u,v,z] of scales) {
      const x=X(u),y=spine(u)+v*depth(u)
      g.fillStyle = v<-.23&&z>.54?'#712002':v>.25?'#fffef0':'#ffe68d'
      g.fillRect(x,y,z> .7?3:2,2+z*2)
      if(z>.84) g.fillRect(x-1.4,y+1,5.5,1.6)
    }
    const base=spine(.13)
    g.translate(75,base)
    g.beginPath()
    g.moveTo(28,0);g.lineTo(15,-21);g.lineTo(-20,-26)
    g.quadraticCurveTo(-51,17,-12,26);g.lineTo(17,17);g.closePath()
    paint(g,ramp(g,0,-20,0,20,['#8c2c09','#ff9920','#ffde95','#fff7d0','#c9ccd4']),'#6e2d1d',1.8)
    g.beginPath();g.moveTo(-15,-18);g.bezierCurveTo(-30,-6,-21,17,-5,18)
    paint(g,null,'#fff7c0',3)
    g.beginPath();g.moveTo(-10,-10);g.quadraticCurveTo(-15,9,5,12)
    paint(g,null,'#ae5022',1.8)
    const mouth=5+2*sin(beat)
    shape(g,[29,-1,12,1,2,7,17,6,31,mouth+1], '#641a25','#9e4221',1.1)
    shape(g,[27,1,15,3,9,5,20,5],'#f99784')
    oval(g,2,-6,7.2,7.6,'#ffda70','#4d2309',1.6)
    oval(g,3,-6,4.9,5.3,'#172337')
    oval(g,4.5,-8,1.7,1.7,'white')
    g.restore()
    g.save(); g.translate(X(.276),spine(.276)+9); g.rotate(.11*sin(beat+.3))
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-13,-7,-43,9);g.quadraticCurveTo(-28,25,0,5);g.closePath()
    paint(g,ramp(g,0,0,-38,11,['#aa2d00','#fa7800','#ffda46']),'#fff7d1',1.6)
    for(let i=0;i<4;i++)shape(g,[-3,2,-36+i*5,7+i*2],null,'#fff0b4',1)
    g.restore()
    const u=.33+phase(time*.62,1)*.44
    glint(g,X(u),spine(u)-depth(u),10*pow(abs(sin(time*4)),6),'#fff8d9')
  }
  function splash(g,x,y,elapsed,intensity) {
    if(elapsed<0||elapsed>1.66) return
    g.save()
    g.translate(x,y)
    g.scale(intensity,intensity)
    const k=elapsed
    for(let i=0;i<3;i++){
      const f=k-i*.15
      if(f<=0||f>=1.35)continue
      g.globalAlpha=.94*(1-f/1.35)
      oval(g,0,0,13+96*sqrt(f),3+16*sqrt(f),null,'#cdffff',3.3-f)
    }
    for(let i=0;i<80;i++){
      const [a,b,c,d]=particles[i]
      const t=k-b*.12
      const h=(124+c*310)*t-410*t*t
      if(t<0||h<0)continue
      const sx=(a-.49)*(35+t*290),sy=-h+9*(b-.5)
      g.globalAlpha=sat(1.4-t)
      shape(g,[sx,sy,sx+(a-.5)*9,sy+(820*t-124-c*310)*.039],null,d>.44?'white':'#86f7ff',1.1+3.3*d)
    }
    g.restore()
  }
  function fishway(g,t,option) {
    const dark=option===2, silt=option===3
    if(dark||silt) {
      g.fillStyle=dark?'#091c54a3':'#754a164c';g.fillRect(0,0,720,360)
      if(dark)glow(g,438,199,183,'151,238,255',.47)
    }
    for (let i=0;i<80;i++){
      const [a,b,c,d]=particles[i]
      const y=213+b*123
      const x=phase(425*a-t*(12+25*b),425)
      if((x<114&&y>285)||(x>286&&y<290))continue
      const light=.5+.5*sin(a*15+t*3.5)
      g.fillStyle='rgba(214,255,255,'+(.68*light)+')'
      g.fillRect(x,y,3+c*17,1+d*1.2)
      if(i%6===0)glint(g,x,y,6*pow(light,5))
    }
    for(const [x,y,w,h] of [[418,230,129,34],[528,186,92,25],[602,159,54,17],[484,145,24,12]]) {
      for(let i=0;i<26;i++){
        const [a,b,c]=particles[i]
        const v=phase(a+t*(1.3+c),1)
        const px=x+b*w-v*8,py=y-b*w*.104+h*v
        shape(g,[px,py,px-2,py+4+6*c],null,'#cdffffa3',1+1.8*c)
      }
    }
    const cycle=4.48, tick=phase(t+1.21,cycle)
    // Time stretches around the apex, while the trajectory itself is ballistic.
    const z=(tick-2.1)/2.12, u=.5+.42*z+.54*z*z*z
    const x=105+362*u, line=306-14*u, y=line-705*u*(1-u)
    const pitch=atan2(1410*u-719,362)*.91
    if(option===1) {
      for (let i=0;i<2;i++){
        const f=phase(t/3.5+.4*i,1)
        g.save();g.translate(75+227*f,221-38*sin(PI*f)+7*i)
        g.rotate(-.56*cos(PI*f));g.scale(.24,.24)
        g.globalAlpha=wave(f,0,.2,.75,1)*.95;trout(g,t+i,9);g.restore()
      }
    }
    splash(g,109,305,tick-.2,.95)
    // Fine spray follows the tail after it clears the surface.
    if(tick>.83&&tick<2.24){
      g.save()
      for(let i=0;i<26;i++){
        const [a,b,c]=particles[i]
        const f=tick-.83-a*.37
        if(f<=0||f>1)continue
        const py=283-356*f*c+356*f*f
        if(py>297)continue
        g.globalAlpha=1-f*.9
        oval(g,117+63*a+(b-.49)*125*f,py,1+1.8*b,1.4+2*c,'#edffff','#86ecff',.6)
      }
      g.restore()
    }
    if(u>-.45&&u<1.45){
      g.save()
      g.beginPath();g.moveTo(0,0);g.lineTo(720,0);g.lineTo(720,282)
      for(let j=720;j>=0;j-=5)g.lineTo(j,310-.038*j+sin(j*.21+t*4)*2)
      g.clip()
      // Soft contact reflection along the surface.
      oval(g,x,line-2,82,9,'#005a784b')
      g.save()
      g.translate(x,y);g.rotate(pitch)
      trout(g,t,10+5*sin(t*2.7))
      g.restore()
      g.restore()
      const locked=wave(u,.03,.26,.69,.96)
      if(locked>0){
        g.save();g.translate(x-18*cos(pitch),y-18*sin(pitch))
        g.globalAlpha=.93*locked
        const a=132*abs(cos(pitch))+51*abs(sin(pitch))+12
        const b=min(y-25-18*sin(pitch),121*abs(sin(pitch))+56*abs(cos(pitch))+9)
        for(const dx of [-1,1])for(const dy of [-1,1]){
          const pts=[dx*(a-18),dy*b,dx*a,dy*b,dx*a,dy*(b-18)]
          shape(g,pts,null,'#05375890',5.2);shape(g,pts,null,'#aefff4',2.7)
        }
        const sweep=sat((u-.23)/.46)
        if(sweep>0&&sweep<1){
          g.fillStyle=ramp(g,-a+2*a*sweep-27,0,-a+2*a*sweep,0,['#b2fff900','#c0fffaa3'])
          g.fillRect(-a+2*a*sweep-27,-b+2,27,2*b-4)
        }
        g.restore()
      }
    }
    splash(g,139,300,tick-.61,1.07)
    splash(g,464,293,tick-3.42,1.07)
    splash(g,439,294,tick-3.6,.7)
    if(tick<1) splash(g,464,293,tick+cycle-3.6,.84)
    glint(g,638,94,4+2*sin(t*5),'#77ffff')
    glow(g,638,94,14,'60,244,255',.45+.3*cos(4*t))
  }

  // A beam, two independent pendulums, and the corresponding source check.
  const brass=['#7b330a','#be5d0a','#f89210','#fffac4','#ffd137','#a4480a','#54200b']
  const edge='#46210f'
  function paper(g,x,y,k,verified) {
    if(k<=0)return
    g.save()
    g.translate(x,y-36-52*(1-k))
    g.rotate((1-k)*.5-.1)
    g.globalAlpha=sat(k*2.2)
    shape(g,[-13,-8,6,-8,15,1,15,32,-13,32],'#fff8e0','#17447c',1.8)
    shape(g,[6,-8,6,1,15,1],'#97c9ff','#17447c',1)
    for(let i=0;i<3;i++)shape(g,[-8,4+5*i,6+(i%2)*4,4+5*i],null,'#347bc4',1.7)
    oval(g,6,23,5.3,5.3,verified?'#009777':'#df541d')
    shape(g,verified?[3,23,5,25,9,20]:[3.2,23,8.9,23],null,'#fff',1.4)
    g.restore()
  }
  function balancePan(g,x,y,swing,weight,verified) {
    const fx=x+sin(swing)*80,fy=y+cos(swing)*80
    const gold=ramp(g,fx-43,0,fx+43,0,brass)
    oval(g,fx,fy,40,4.6,'#9c4608',edge,2)
    paper(g,fx,fy,weight,verified)
    for(const dx of [-35,0,35]){
      const a=fx+dx
      shape(g,[x,y,a,fy],null,edge,4.3)
      shape(g,[x,y,a,fy],null,'#f59000',2.4)
      for(let i=0;i<10;i++){
        const q=(i+.44)/10
        oval(g,x+(a-x)*q,y+(fy-y)*q,1.7,2.5,'#ffdd67','#713700',.8)
      }
    }
    g.beginPath()
    g.moveTo(fx-42,fy)
    g.quadraticCurveTo(fx-37,fy+20,fx,fy+20)
    g.quadraticCurveTo(fx+37,fy+20,fx+42,fy)
    g.closePath()
    paint(g,gold,edge,2.7)
    shape(g,[fx-42,fy-1,fx+42,fy-1,fx+41,fy+3,fx-41,fy+3],gold,edge,1.4)
    shape(g,[fx-33,fy,fx+35,fy],null,'#fffacd',1.6)
    oval(g,fx+2,fy+9,5.6,2.3,'#fff5b8')
  }
  function documentScreen(g,t,bad) {
    g.save()
    g.transform(1,.04,-.205,1,558,143)
    const done=step(2.05,2.42,t)*(1-step(5.25,5.9,t))
    const ink=bad?'#d44821':'#008a74'
    for(let i=0;i<8;i++){
      const length=[84,66,50,101,92,55,74,52][i]
      const w=length*step(i*.09,.34+i*.09,t)*(1-step(5.8,6.1,t))
      const y=i*10
      if(i===2||i===5){
        g.fillStyle=i===2?'#ffdc3f':bad?'#ffb58d':'#78e4d0'
        g.fillRect(-2,y-2,w*step(i===2?.54:1.38,i===2?1.2:1.92,t)+4,8)
      }
      g.fillStyle=i===0?'#125699':i===2||i===5?'#6c613a':'#4892d1'
      g.fillRect(0,y,w,i===0?5:2.8)
    }
    if(t>.16&&t<2.14){
      const py=2+(t-.16)*39
      g.fillStyle='#2bd9ea42';g.fillRect(-7,py-8,117,10)
      g.fillStyle='#38bae4';g.fillRect(-7,py,117,1.4)
    }
    if(done>0){
      g.save();g.translate(92,70)
      const size=done*(1+.15*sin(PI*done))
      g.scale(size,size)
      oval(g,0,0,16,16,'#fff9e4')
      oval(g,0,0,13.5,13.5,ink)
      shape(g,bad?[-5,-5,5,5]:[-7,-.5,-2,5,7,-6],null,'#fff',3.4)
      if(bad)shape(g,[5,-5,-5,5],null,'#fff',3.4)
      g.restore()
    }
    g.restore()
  }
  function legal(g,time,option) {
    const t=phase(time+.52,6.1)
    const bad=option===1 || option===2
    const left=wave(t,.01,.65,5.34,6.04),right=wave(t,1.32,1.95,5.34,6.04)
    const impulse=delay=>t<delay?0:sin((t-delay)*8.6)*Math.exp(-(t-delay)*1.7)
    const wobble=impulse(.46)-impulse(1.78)
    const angle=-.183*(left-right)-.121*wobble+.012*sin(2*time)+(bad?.117:0)*right
    documentScreen(g,t,bad)
    const base=ramp(g,233,0,276,0,brass)
    oval(g,242,214,61,7,'#001c58a6')
    // The metal column has stepped collars, with lighting fixed in world space.
    for(const [y,w,h] of [[208,43,9],[201,35,8],[195,23,7],[183,14,13],[165,8,23],[87,8,79],[57,10,32],[42,7,21]]){
      const mat=ramp(g,254-w,0,254+w,0,brass)
      shape(g,[254-w,y+2,254-w*.77,y-3,254+w*.77,y-3,254+w,y+2,254+w,y+h-2,254+w*.74,y+h,254-w*.74,y+h,254-w,y+h-2],mat,edge,2.3)
      shape(g,[254-w*.64,y-1,254+w*.64,y-1],null,'#ffec6b',1.8)
    }
    for(const y of [49,84,94,166,184])oval(g,254,y,13,5,base,edge,2.2)
    shape(g,[244,41,245,31,251,25,254,18,258,25,264,31,265,41,258,47,248,47],ramp(g,244,0,265,0,brass),edge,2.7)
    g.save();g.translate(254,69);g.rotate(angle)
    for(const d of [-1,1]){
      g.save();g.scale(d,1)
      g.beginPath();g.moveTo(0,2)
      g.bezierCurveTo(28,-17,55,16,78,4);g.lineTo(81,-4)
      g.quadraticCurveTo(93,8,78,13)
      g.bezierCurveTo(52,22,25,-1,0,13)
      g.closePath();paint(g,ramp(g,0,-5,0,18,['#fff8b4','#ffba1c','#ce6000','#703005']),edge,2.5)
      g.beginPath();g.moveTo(7,0);g.bezierCurveTo(34,-7,46,12,74,8);paint(g,null,'#fffac1',2)
      oval(g,78,4,6,6,'#ffba14',edge,2)
      g.restore()
    }
    g.restore()
    oval(g,254,73,12,12,base,edge,2.5)
    oval(g,254,73,5,5,'#fffaaf','#9c4f0e',1.2)
    for (const d of [-1,1]){
      const x=254+d*74*cos(angle)-13*sin(angle),y=69+d*74*sin(angle)+13*cos(angle)
      balancePan(g,x,y,(.025*sin(4.6*time)+.076*wobble)*d,d<0?left:right,d<0||!bad)
    }
    glint(g,252,31,12*pow(.5+.5*cos(time*2.2),6),'#fffcea')
    glint(g,266,207,11*pow(.5+.5*sin(time*2.17),5),'#fffcea')
    for (let i=0;i<14;i++) {
      const [a,b,c]=particles[i]
      const s=phase(time*.11+a,1)
      glint(g,134+380*b+s*42,260*(1-s),(.9+c*1.8)*sin(PI*s),'#fff7cc')
    }
  }

  function flock(g,t,x0,x1,y,span,col) {
    for(let i=0;i<5;i++){
      const q=phase((t-i*.46)/span,1)
      const x=x0+(x1-x0)*q, py=y+8*sin(q*6)+[0,-10,6,-4,14][i]
      const tilt=3.9*cos(8*t+2*i)
      g.save()
      g.globalAlpha=wave(q,0,.08,.9,1)
      g.translate(x,py);g.scale(1-i*.078,1-i*.078)
      shape(g,[-8,tilt,-4,tilt*.55-1,0,1,4,tilt*.55-1,8,tilt],null,col,1.6)
      g.restore()
    }
  }
  function sunlight(g,t,sourceX,reach) {
    g.save()
    g.globalAlpha=.8+.15*sin(t*.87)
    const drift=sin(t*.6)*18
    const light=ramp(g,0,0,0,reach,['#fff8ba3e','#fff9ce1b','#fff8a900'])
    for(let i=0;i<3;i++){
      const x=sourceX+[0,76,109][i],width=[43,11,25][i]
      shape(g,[x,0,x+width,0,x+width-reach*.5+drift,reach,x-reach*.6+drift,reach],light)
    }
    g.restore()
  }
  function farm(g,t){
    flock(g,t+2,245,610,55,11,'#286087')
    sunlight(g,t,172,300)
    for(let i=0;i<17;i++){
      const [a,b,c]=particles[i]
      const k=phase(a+t*.136,1)
      g.globalAlpha=sin(PI*k)
      oval(g,140+449*b+47*sin(k*3.5+c*6),212-145*k,1.4+c*1.8,1.2+c,'#ffffb4')
    }
    g.globalAlpha=1
    for (const [i,x,y] of [[0,235,201],[1,350,204],[2,487,219],[3,621,261]]){
      glint(g,x,y,10*pow(.5+.5*sin(t*2.1-i*2.17),12),'#fffbe1')
    }
    // Flickering sun through the leaves on the wooden counter.
    for(let i=0;i<10;i++){
      const [a,b]=particles[i]
      oval(g,87+130*a+9*sin(t+a*3),298+35*b,9+5*sin(t+b*4),2.5,'#fff59b47')
    }
  }
  function poetry(g,t){
    flock(g,t+4,282,578,48,14,'#35577a')
    const x=222+phase(t*.035+.25,1)*240
    const y=188+1.1*sin(2.3*t)
    for(let i=0;i<33;i++){
      const [a,b,c]=particles[i]
      g.globalAlpha=.26+.64*pow(.5+.5*cos(4*t+b*5),4)
      g.fillStyle='#eaffff'
      g.fillRect(174+a*342+6*sin(t+b*3),178+b*38,4+c*13,1.6)
    }
    g.globalAlpha=wave(x,222,240,445,462)
    shape(g,[x-32,y+6,x+19,y+6,x+7,y+9,x-37,y+9],'#d9ffffb0')
    shape(g,[x-20,y,x+21,y,x+13,y+6,x-13,y+6],'#60301b','#3a2d32',1)
    shape(g,[x-1,y,x+1,y-31],null,'#533321',1.4)
    shape(g,[x+1,y-29,x+12,y-15,x+16,y-4,x+2,y-3],'#fff2ba','#b85a2d',1)
    shape(g,[x-2,y-24,x-13,y-8,x-2,y-6],'#e37647','#aa4c31',1)
    for(let i=0;i<6;i++){
      g.fillStyle='#ffcb8b99';g.fillRect(x+i+2*sin(5*t+i),y+8+i*1.7,12-i,1)
    }
    g.globalAlpha=1
    for(let i=0;i<8;i++){
      const [a,b,c]=particles[i]
      const q=phase(a+t*(.1+.035*c),1)
      g.save()
      g.globalAlpha=wave(q,0,.1,.83,1)
      g.translate(68+183*b+q*258+32*sin(q*9+a*6),17+314*q)
      g.rotate(9*q+7*b); g.scale(.45+.55*abs(cos(q*9)),.54+.48*b)
      g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-11,-1,-4,-12,0,-6)
      g.bezierCurveTo(7,-13,9,-1,0,6);paint(g,'#ffc6d5','#ee849d',.85)
      g.restore()
    }
  }
  function care(g,t) {
    // Place the trace inside the existing monitor, including its perspective.
    g.save(); g.transform(1,-.06,-.14,1,387,123)
    g.beginPath();g.rect(-7,0,145,83);g.clip()
    g.fillStyle=ramp(g,0,0,0,83,['#0f2045','#092349','#07264c'])
    g.fillRect(-7,0,145,83)
    for(let i=0;i<15;i++)shape(g,[i*10,0,i*10,84],null,'#28779733',.72)
    for(let i=0;i<9;i++)shape(g,[-7,i*10,142,i*10],null,'#28779733',.72)
    const beat=phase(t,.94)/.94
    const gauss=(x,m,s)=>Math.exp(-(((x-m)/s)**2))
    const signal=x=>{
      const a=phase(x/58+.45,1)
      return 42-4*gauss(a,.16,.052)+6*gauss(a,.37,.031)-31*gauss(a,.45,.041)+16*gauss(a,.535,.033)-8*gauss(a,.78,.091)
    }
    let trace=[]
    for(let i=-8;i<140;i++)trace.push(i,signal(i-58*beat))
    shape(g,trace,null,'#00d9ff4d',6);shape(g,trace,null,'#7fffff',2.5)
    g.restore()
    const pulse=pow(1-beat,7)+.35*Math.exp(-(((beat-.25)/.07)**2))
    g.save()
    g.translate(543,118);g.scale(1+.27*pulse,1+.27*pulse)
    shape(g,[0,11,-12,0,-12,-5,-7,-10,-3,-10,0,-6,4,-10,8,-10,12,-5,12,0],'#ff486a')
    glow(g,0,0,24,'255,55,89',.42*pulse)
    g.restore()
    for(let i=0;i<4;i++){
      const v=6+4*i+4*sin(4*t+i)
      g.fillStyle=['#059cda','#0ddce0','#f5ce5c','#fd736d'][i]
      g.fillRect(525+9*i,160-v,5,v)
    }
    glow(g,387,244,22,'48,255,236',.25+.16*sin(4*t))
    sunlight(g,t,309,225)
  }
  function studio(g,t) {
    const night=root.dataset.theme==='dark'
    if (night) {
      const sky=[[267,40],[306,63],[348,42],[370,71],[408,64],[446,92]]
      for(let i=0;i<sky.length;i++){
        const [x,y]=sky[i],f=phase(t*.14+.25,1)*9-i*.57
        const a=wave(f,0,.94,3.5,5.4)
        if(a<=0)continue
        if(i>0){
          const [px,py]=sky[i-1]
          shape(g,[px,py,px+(x-px)*sat(f),py+(y-py)*sat(f)],null,'rgba(141,205,255,'+(.48*a)+')',.8)
        }
        glow(g,x,y,10,'100,179,255',.45*a)
        glint(g,x,y,4*a,'#d9fcff')
      }
      glow(g,193,60,57,'115,181,255',.22+.07*sin(t))
    } else {
      sunlight(g,t,356,348)
      flock(g,t+2.8,268,453,109,13,'#486296')
    }
    for(let i=0;i<(night?34:18);i++){
      const [a,b,c,d]=particles[i]
      const f=phase(a+t*(.072+.052*d),1)
      const x=146+b*341+19*sin(f*6+6*a), y=(night?299:327)-f*(night?207:238)
      const k=pow(abs(sin(PI*f)),1.6)*(.54+.4*sin(t*3.3+a*8))
      if(night&&y>162&&x>246)continue
      if(night)glow(g,x,y,4+c*6,'126,255,236',k*.83)
      g.globalAlpha=k
      g.fillStyle=night?'#c1fff0':'#ffffda'
      g.fillRect(x,y,1.6+c*1.6,1.6+c*1.6)
    }
    g.globalAlpha=1
    // Window reflections and code cursor on the secondary display.
    const u=phase(t*.31,1)
    g.save();g.transform(1,.024,0,1,396,183)
    g.beginPath();g.rect(0,0,78,71);g.clip()
    const px=132*u-28
    shape(g,[px,0,px+17,0,px-12,75,px-29,75],'#9ceaff14')
    g.restore()
  }

  const draw = {studio,farm,poetry,'smart-care':care,fishway,legal}
  const backgrounds=new Map()
  const surfaces=new Map()
  let frame=0, last=0
  const watchSize=new ResizeObserver(entries=>{
    for (const {target,contentRect} of entries) {
      const state=surfaces.get(target)
      if(state)state.width=contentRect.width
    }
    schedule()
  })
  const watchView=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const state=surfaces.get(entry.target)
      if(state) state.visible=entry.isIntersecting
    }
    schedule()
  })
  function attach(host) {
    if (surfaces.has(host))return
    const name=host.dataset.scene||'studio'
    if(!draw[name])return
    const canvas=document.createElement('canvas')
    canvas.className='live-layer'
    canvas.setAttribute('aria-hidden','true')
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const state={name,canvas,ctx,clock:0,visible:false,dialog:host.closest('dialog'),width:0}
    if(name==='fishway'||name==='legal'){
      if(!backgrounds.has(name)){
        const plate=new Image()
        plate.onload=schedule
        plate.src=imagePath(name+'-stage')
        backgrounds.set(name,plate)
      }
      state.plate=backgrounds.get(name)
    }
    host.append(canvas)
    surfaces.set(host,state)
    watchSize.observe(host);watchView.observe(host)
  }
  function refresh() {
    for(const [el,state] of surfaces){
      if(!el.isConnected||!motionEnabled()){
        watchView.unobserve(el);watchSize.unobserve(el)
        state.canvas.remove()
        surfaces.delete(el)
      }
    }
    if (motionEnabled()) {
      $$('.weather,.artwork').forEach(attach)
      schedule()
    } else {
      cancelAnimationFrame(frame); frame=last=0
    }
  }
  function schedule() {
    if (!frame&&motionEnabled()&&!document.hidden) frame=requestAnimationFrame(tick)
  }
  function tick(now) {
    frame=0
    if (!motionEnabled()||document.hidden)return
    if (now-last<1000/32) return schedule()
    const dt=last?min((now-last)/1000,.062):0
    last=now
    const front=viewer.open?viewer:palette.open?palette:detail.open?detail:null
    let playing=false
    for (const [host,state] of surfaces){
      const {canvas,ctx:g,name,dialog,plate}=state
      if (!state.visible||dialog!==front||state.width<=0||(plate&&!plate.naturalWidth)) continue
      const ratio=name==='studio'?941/1672:.5
      const width=Math.round(min(1536,max(600,state.width*min(2,devicePixelRatio*1.35))))
      if(canvas.width!==width){
        canvas.width=width;canvas.height=Math.round(width*ratio)
      }
      if(state.example!==host.dataset.example){
        state.example=host.dataset.example
        state.clock=0
      }
      const h=720*ratio
      g.setTransform(width/720,0,0,canvas.height/h,0,0)
      g.clearRect(0,0,720,h)
      g.save()
      g.lineCap='round';g.lineJoin='round'
      try {
        if(plate) g.drawImage(plate,0,0,720,360)
        draw[name](g,state.clock,Number(state.example||0))
      } finally {g.restore()}
      if(!canvas.classList.contains('painted'))canvas.classList.add('painted')
      playing=true
      state.clock+=dt
    }
    if(playing)schedule()
    else last=0
  }
  const changes=new MutationObserver(refresh)
  changes.observe(root,{attributes:true,attributeFilter:['data-motion']})
  for(const d of [detail,viewer,palette]){
    changes.observe(d,{attributes:true,attributeFilter:['open'],childList:true})
  }
  prefersStill.addEventListener('change',refresh)
  document.addEventListener('visibilitychange',()=>{last=0;schedule()})
  refresh()
})()
