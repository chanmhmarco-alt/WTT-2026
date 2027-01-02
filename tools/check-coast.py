"""Browser integration checks. Run with Python Playwright and Chromium installed.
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
    issues=[]
    page.on('pageerror',lambda e:issues.append(str(e)))
    page.on('response',lambda r:issues.append(r.url) if 'coast' in r.url and r.status>=400 else None)
    page.on('console',lambda m:issues.append(m.text[:300]) if 'Shader Error' in m.text else None)
    page.route('**/*',lambda r:r.abort() if ('lumina.mp3' not in r.request.url and (r.request.resource_type=='media' or '.mp3' in r.request.url.lower() or '.mp4' in r.request.url.lower())) else r.continue_())
    page.on('dialog',lambda d:d.accept())
    page.add_init_script("const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='animate'?0:raf(f)")
    page.goto(url,wait_until='domcontentloaded',timeout=120000)
    print(page.evaluate("""async()=>{
      await enterOpenWorld(true,true);selectStarterCar('maybach');
      const o=state.openWorld,v=AIValley;
      const actualDraw=renderer.render.bind(renderer);
      o.ultraFx=false;renderer.render=()=>{};
      let time=10;
      function step(n=2){while(n--)updateOpenWorldFrame(.05,time+=.05)}
      const assert=(ok,reason)=>{if(!ok)throw Error(reason)};
      function click(text){
        valleyMenu();
        const node=[...atlas.querySelectorAll('button')].find(b=>b.textContent.includes(text));
        assert(node,text);node.click();step();
      }
      async function visit(i){
        teleportOpenWorld('av'+i);step();
        const d=v.zones[i],loaded=await d.group.userData.ready;
        if(loaded)assert(loaded.every(x=>x.status==='fulfilled'),'missing model '+i);
        return d
      }
      assert(v.landmarks.length===73&&v.homes.length===10,'passport length');
      const old=state.city.valley=['s:0','s:70',...Array.from({length:8},(_,n)=>'home'+n)];
      const d=await visit(3);
      state.city.cash=80000000;
      const testHome=j=>{
        const place=d.lots[j<5?(j+1)%5:j];
        assert(place.id===v.homes[j]&&Math.abs(o.walkX-d.x-place.x)<.1&&Math.abs(o.walkZ-d.z-place.z-7)<.1,place.id);
        assert(!v.resolve(o.walkX,o.walkZ,.55).hit,'blocked '+place.id);
      };
      for(let j=0;j<10;j++){
        click(v.homes[j]+' · ');testHome(j);
        click('Gallery lights');
        if(j===8){click('Telescope');assert(camera.fov===16,'scope');click('Close view')}
      }
      assert(state.city.cash===10000000&&old.includes('s:70')&&old.includes('home9'),'ownership persistence');
      click('Prism Court · ');assert(state.city.cash===10000000,'repeat charge');
      const g=await visit(2);
      for(const p of g.lots.concat(d.lots)){
        const z=g.lots.includes(p)?g:d;
        for(let i=-9;i<11;i++)assert(!v.resolve(z.x+p.x,z.z+p.z+p.l/2+i,.55).hit,'blocked door '+p.id)
      }
      for(const lot of [d,g]){
        await visit(lot.i);
        o.walkX=lot.x;o.walkZ=lot.z+74;step();
        click('空中觀景台');assert(v.terrace===lot&&o.walkY>24,'terrace');
        click('返回大堂');assert(!v.above,'exit terrace');
      }
      await visit(2);
      click('Spectrum lift');step(125);
      assert(o.walkY===58&&v.above,'lift up');
      state.input.keys.KeyW=true;step(154);state.input.keys.KeyW=false;
      assert(Math.abs(o.walkZ-g.z-17.25)<.2,'gallery rail');
      click('Aurora');click('Binoculars');click('Close view');click('Return to plaza');step(124);
      assert(!v.above&&o.walkY===.115,'lift down');
      click('Spectrum lift');step(35);
      await visit(9);assert(!v.above,'reset lift');
      state.city.cash=0;click('Aurora');assert(!v.above,'insufficient balance');
      state.city.cash=500;click('Aurora');Coast.advance(120,o);step(2);
      assert(o.walkY>150&&v.above,'wheel elevation');
      click('First person');click('Panorama');click('Exit ride');
      assert(!v.above&&state.city.cash===465,'wheel exit');
      click('Upper deck');step(8);assert(Coast.mounted&&o.walkY>26,'upper deck');
      Coast.advance(90,o);step();
      assert(!v.above&&state.city.cash===453,'carousel exit');
      click('Lumina');step();assert(o.walkY<24,'lower deck');
      await visit(0);assert(!v.above,'cancel on travel');
      click('12F');assert(v.bridge>0,'OpenAI');click('Lobby');
      await visit(1);click('Glass lift →');step(110);assert(v.above,'Claude');
      await visit(2);click('Neon dusk');o.camPitch=-.27;step(15);
      renderer.render=actualDraw;
      actualDraw(scene,camera);
      return ['PASS',v.homes.length,v.landmarks.length,o.walkY,renderer.info.render.triangles]
    }"""),flush=True)
    if '--capture' in argv:
        page.screenshot(path=str(root.parent/('Coast-touch.png' if mobile else 'Coast-game.png')))
    page.evaluate("async()=>await exitOpenWorld(false)")
    page.wait_for_timeout(500)
    browser.close()
    assert not issues,issues
server.shutdown()
