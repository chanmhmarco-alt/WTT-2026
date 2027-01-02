"""City atlas and phone integration checks. Run with Python Playwright and Chromium installed.
Uses an isolated, disposable browser context. Runs no purchases on real accounts.
"""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server = ThreadingHTTPServer(('127.0.0.1',0), partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=next((a for a in argv if a.startswith('https://')),f'http://127.0.0.1:{server.server_port}/')
mobile='--touch' in argv
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--mute-audio'])
    page=browser.new_page(viewport={'width':844 if mobile else 1248,'height':390 if mobile else 780},has_touch=mobile,is_mobile=mobile)
    directory=root.parent/'cityqa'
    def snap(name):
        if '--capture' not in argv:return
        directory.mkdir(exist_ok=True)
        page.wait_for_timeout(330)
        page.screenshot(path=str(directory/(name+'.jpg')),quality=92)
    issues=[]
    page.on('pageerror',lambda e:issues.append(str(e)))
    page.on('response',lambda r:issues.append(r.url) if 'coast' in r.url and r.status>=400 else None)
    page.on('console',lambda m:issues.append(m.text[:300]) if 'Shader Error' in m.text else None)
    page.route('**/*',lambda r:r.abort() if ('lumina.mp3' not in r.request.url and (r.request.resource_type=='media' or '.mp3' in r.request.url.lower() or '.mp4' in r.request.url.lower())) else r.continue_())
    page.on('dialog',lambda d:d.accept())
    page.add_init_script("const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='animate'?0:raf(f)")
    page.goto(url,wait_until='domcontentloaded',timeout=120000)
    drive = """()=>{
 const S=Streets,world=openWorld,c=world.maybach,car=c.state;
 const assert=(cond,what)=>{if(!cond)throw Error(what)};
 const blocked=[];
 for(const {a,b,r,len} of S.edges)for(let i=0;i<len;i++){
  const x=a.x+(b.x-a.x)*i/len,z=a.z+(b.z-a.z)*i/len;
  if(world.resolveWorldCollision(x,z,2.35).hit){blocked.push(r.name);break}
 }
 assert(!blocked.length,'Roads obstructed '+blocked.join(', '));
 for(const p of S.points)assert(S.route({x:0,z:63},p),'Unreachable: '+p.name);
 let hits=0,height=0,delta=0;
 const collision=(x,z,r)=>{let res=world.resolveWorldCollision(x,z,r);hits+=Number(res.hit);return res};
 function ride(x,z,yaw,checkpoints){
  car.isDriving=true;c.setTransform(x,z,yaw,world.surfaceHeight);car.speed=0;
  for(const [X,Z] of checkpoints){
   let i=0;
   while(Math.hypot(X-car.pos.x,Z-car.pos.z)>6.4&&++i<4200){
    const angle=Math.atan2(car.pos.x-X,car.pos.z-Z)-car.yaw;
    const steer=Math.atan2(Math.sin(angle),Math.cos(angle))*1.55,d=Math.hypot(X-car.pos.x,Z-car.pos.z);
    const want=d<24?8:18,y=car.pos.y;
    c.update(.035,i*.035,{throttle:car.speed<want?1:0,steer,brake:car.speed>want+1?1:0},world.surfaceHeight,collision,{wetness:0},false);
    height=Math.max(height,car.pos.y);delta=Math.max(delta,Math.abs(y-car.pos.y))
   }
   assert(i<4200,'Stuck towards '+[X,Z]+' at '+JSON.stringify(car.pos))
  }
 }
 ride(0,63,Math.PI,[[0,126],[-215,126],[-215,-126],[-388,-126],[-573,-126],[-700,-126],[-700,50],[-1000,50],[-1600,50],[-2200,50],[-2685,50],[-2685,14]]);
 ride(-440,126,Math.PI/2,[[-700,126],[-700,50],[-885,50],[-885,14]]);
 assert(hits===0,'Collision '+hits);assert(height>9,'No hill');assert(delta<.24,'Surface step '+delta);
 return {hits,height,delta,nodes:S.nodes.length,points:S.points.length}
}
"""
    page.set_default_timeout(45000)
    page.evaluate("""async()=>{
      await enterOpenWorld(true,true);selectStarterCar('maybach');
      const ow=state.openWorld;ow.ultraFx=false;
      window.drawShot=renderer.render.bind(renderer);renderer.render=()=>{};
      window.frame=(n=1)=>{for(let i=0;i<n;i++)updateOpenWorldFrame(.04,18+.04*i)};
      frame(4)
    }""")
    print('Drive',page.evaluate(drive),flush=True)
    page.evaluate("""async()=>{
      const car=openWorld.maybach;car.state.isDriving=false;
      const ow=state.openWorld;ow.walkX=-397;ow.walkZ=-130;ow.camYaw=-Math.PI/2;ow.camPitch=-.12;
      car.setTransform(-439,-133,Math.PI/2,openWorld.surfaceHeight);
      setOpenWorldHour(17.5);frame(16);
      const check=await openWorld.root.getObjectByName('AI Valley').userData.metroReady;
      if(check.some(x=>x.status==='rejected'))throw Error('Street asset failed');
      frame(3);if(location.protocol==='https:'||window.captureWorld)drawShot(scene,camera)
    }""".replace("window.captureWorld",str('--capture' in argv).lower()))
    if mobile:page.tap('#cityMap')
    else:page.keyboard.press('u')
    page.wait_for_selector('#cityGrid')
    snap('MapTouch' if mobile else 'Atlas')
    page.click('#style')
    page.click('#centre')
    if not mobile:
        p=page.locator('#cityGrid').bounding_box()
        page.mouse.move(p['x']+p['width']/2, p['height']/2)
        page.mouse.down()
        page.mouse.move(p['x']+p['width']/2+92, p['height']/2+30,steps=14)
        page.mouse.up()
        page.mouse.wheel(0,230)
        page.wait_for_timeout(650)
        snap('NeonMap')
    page.click('#style')
    page.click('#style')
    page.click('#style')
    page.fill('#findPlace','Google')
    page.click('#results button:first-child')
    snap('DistrictTouch' if mobile else 'District')
    page.click('#fit')
    snap('RouteTouch' if mobile else 'Route')
    page.click('#star')
    page.click('#go')
    assert page.evaluate("()=>{frame(5);return Metro.target.name.includes('Google')}")
    snap('GPSmobile' if mobile else 'GPS')
    if mobile:page.tap('#cell')
    else:page.keyboard.press('p')
    page.wait_for_selector('#pHome')
    snap('PhoneMobile' if mobile else 'Home')
    page.click('[data-app=ChatGPT]')
    page.locator('.chip').first.click()
    page.wait_for_function("document.querySelector('.feed').innerText.includes('1/2')")
    snap('MathMobile' if mobile else 'Solve')
    page.click('#pHome')
    page.click('[data-app=Claude]')
    page.get_by_text('History',exact=True).click()
    assert '1914' in page.locator('.feed').inner_text()
    snap('ClaudeMobile' if mobile else 'History')
    page.click('#pHome')
    page.click('[data-app=Gemini]')
    page.get_by_text('GPS',exact=True).click()
    assert 'Silicon Gate' in page.locator('.feed').inner_text()
    snap('GeminiMobile' if mobile else 'Assistant')
    page.click('#pHome')
    page.click('[aria-label="Home page 2"]')
    snap('AppsTouch' if mobile else 'Apps')
    page.click('[data-app=Camera]')
    page.evaluate("()=>{if(window.useCamera)drawShot(scene,camera);Handset.copyFrame()}".replace("window.useCamera",str('--capture' in argv).lower()))
    if '--capture' in argv and page.get_by_text('Record',exact=True).count():
        page.get_by_text('Record',exact=True).click()
        page.evaluate("()=>{drawShot(scene,camera);Handset.copyFrame()}")
        page.wait_for_timeout(280)
        page.evaluate("()=>{drawShot(scene,camera);Handset.copyFrame()}")
        page.wait_for_timeout(600)
        page.get_by_text('Stop',exact=True).click()
        page.wait_for_function("document.querySelector('.appContent').innerText.includes('Clip saved')")
    if '--capture' in argv:
        assert page.evaluate("""()=>{
          const c=document.querySelector('.pPreview');
          return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4!==3&&v>60)
        }"""),'Blank preview'
    page.click('.shutter')
    page.wait_for_function("document.querySelector('.appContent').innerText.includes('Saved to Photos')")
    snap('CameraTouch' if mobile else 'Camera')
    page.get_by_text('View photos',exact=True).click()
    page.wait_for_selector('.pPreview')
    if page.locator('video.pPreview').count():
        page.wait_for_function("document.querySelector('video.pPreview').readyState>=2")
    snap('PhotosTouch' if mobile else 'Photos')
    print('Maths',page.evaluate("""async()=>{
      for(const [input,answer] of [['solve x^2+1=0','No real roots'],['4 choose 2','6'],['determinant 4 3 2 5','14'],['differentiate x^3','3·x²'],['integrate 5*x^4','x^5'],['sin(pi/6)','1/2'],['mean 3 5 7','5']]){
        let r=await Tutor.solve(input);if(!r.includes(answer))throw Error(input+' gave '+r)
      }
      return 'PASS'
    }"""),flush=True)
    for i,name in enumerate(page.evaluate('Handset.apps')):
        if name in ['Maps','Photos','Camera','ChatGPT','Claude','Gemini']:continue
        page.evaluate("s=>Handset.launch(s)",name)
        assert page.locator('.appContent > *').count(),name
        if not mobile:snap('App-'+name.replace(' ','-'))
    page.evaluate("Handset.launch('Arcade')")
    for i in range(8):
        page.locator('.appContent .pRow').nth(i).click()
        if i!=6:page.get_by_text('Play',exact=True).click()
        if i==0:page.locator('.pad button').first.click()
        if i==6:
            assert page.locator('.skyBoard').is_visible()
            assert page.locator('.skyBoard b').count()==2
            page.locator('.pad button').nth(1).click()
            page.keyboard.press('ArrowDown')
            assert page.evaluate("Metro.store('skyline1').round.moves")>=1
            page.get_by_text('Undo',exact=True).click()
        page.wait_for_timeout(185)
        if i!=6:assert page.locator('.arcade canvas').is_visible()
        if not mobile:snap('Game'+str(i+1))
        elif i==1:snap('KartMobile')
        page.get_by_text('All games',exact=True).click()
    page.keyboard.press('Escape')
    assert page.evaluate('()=>!state.openWorld.modalOpen')
    print('PASS: atlas, phone, 36 apps and 8 arcade starts',flush=True)
    page.evaluate("async()=>await exitOpenWorld(false)")
    browser.close()
    assert not issues,issues
server.shutdown()
