"""Test Skyline on deterministic boards in a disposable browser, including a touch swipe."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

assets = Path(__file__).resolve().parents[1] / 'assets' / 'openworld_la'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(has_touch=True, viewport={'width': 844, 'height': 390})
    page.set_content('''<dialog id="metro" class="phone" open><div id="framePocket">
      <div id="pScreen"><header></header><div id="pBody" class="onApp">
      <div class="appBar" style="height:40px"></div><section class="appContent"></section>
      </div><footer><button id="pHome"></button></footer></div></div></dialog>''')
    page.add_style_tag(path=assets / 'metro.css')
    page.add_script_tag(path=assets / 'skyline.js')
    page.evaluate('''()=>{
      const db={score6:80};
      window.Metro={store:(k,v)=>{if(v!==undefined)db[k]=structuredClone(v);return structuredClone(db[k])}};
      window.mount=cells=>{
        if(cells)db.skyline1={round:{cells,score:0,moves:0,continued:false}};
        window.unmount?.();
        window.unmount=Skyline2048.start(document.querySelector('.appContent'),()=>{})
      }
    }''')
    def start(*cells):
        page.evaluate('mount', list(cells) + [0]*(16-len(cells)))
    def read():
        return page.evaluate("Metro.store('skyline1').round")
    def press(label):
        page.get_by_role('button', name=label, exact=True, disabled=False).filter(visible=True).click()
    start(2, 2, 4, 4)
    press('Left')
    assert read()['cells'][:2]==[4, 8] and read()['score']==12 and read()['moves']==1
    assert page.evaluate("Metro.store('score6')")==80
    saved = read()
    page.evaluate('mount()')
    assert read()==saved
    press('Undo')
    assert read()['moves']==0 and read()['cells'][:4]==[2, 2, 4, 4]
    start(2, 4, 8)
    saved=read()
    press('Left')
    assert saved==read()
    press('Right')
    assert read()['cells'][1:4]==[2, 4, 8]
    press('New game')
    press('Cancel')
    assert read()['moves']==1
    start(2,0,0,0,2,0,0,0,2,0,0,0,2)
    press('Up')
    assert read()['cells'][::4][:2]==[4,4] and read()['score']==8
    start(1024,1024)
    press('Left')
    assert page.get_by_text('2048 reached!').is_visible()
    press('Keep playing')
    assert read()['continued'] and page.evaluate("Metro.store('score6')")==2048
    start(2,2,8,16,8,16,32,64,16,32,64,128,32,64,128,256)
    press('Left')
    assert page.get_by_text('No moves left').is_visible()
    press('Undo')
    assert read()['moves']==0
    start(4,8)
    session=page.context.new_cdp_session(page)
    board=page.locator('.skyBoard')
    r=board.bounding_box()
    for kind,offset in [('touchStart',0),('touchMove',60),('touchEnd',60)]:
        session.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else
                     [{'x':r['x']+45,'y':r['y']+30+offset}]})
    page.wait_for_function("Metro.store('skyline1').round.moves===1", timeout=3000)
    assert read()['cells'][12:14]==[4,8]
    for w,h in [(844,390),(667,375),(568,320),(390,844),(320,568),(1152,720),(1280,900)]:
        page.set_viewport_size({'width':w,'height':h})
        r=board.bounding_box()
        assert abs(r['width']-r['height'])<1 and r['height']>=150,(w,h,r)
        assert page.locator('.appContent').evaluate('s=>s.scrollHeight<=s.clientHeight+1'), (w,h,r)
    browser.close()
    print('PASS: slide, merge, score, resume, undo, restart, win, loss, swipe and seven layouts')
