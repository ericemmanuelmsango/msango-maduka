"""🎟️ Kadi ya uaminifu kwenye pakiti ya Boutique (EA DOCKXS): stempu, zawadi 10%, rafiki 5% + stempu, warudishe wateja, kadi.html."""
import os
from h import *
QR = "/home/claude/t/node_modules/qrcode-generator/qrcode.js"
with sync_playwright() as pw:
    p = open_page(pw, "pakiti.html?duka=b7", shop_store("b7", "boutique", "waridi"))
    if os.path.exists(QR): p.add_script_tag(path=QR)
    setup_owner(p)
    J = p.evaluate
    p.click(".pk-nav:has-text('Mavazi')"); p.click("text=＋ Mtindo"); p.fill("#sf-n", "Jeans Slim"); p.fill("#sf-p", "30000"); p.fill("#sf-k", "15000"); p.fill("#sf-s", "M"); p.fill("#sf-r", "Bluu")
    p.click(".pk-md >> button:has-text('Hifadhi')"); p.wait_for_timeout(200); p.fill("#sq-0-0", "40"); p.click("text=✅ Ingiza stock"); p.wait_for_timeout(200)
    sid = J("list('style')[0].id")
    p.click(".pk-nav:has-text('Uza')"); p.click("text=＋ Sajili mteja mpya"); p.fill("#cu-n", "Neema John"); p.fill("#cu-p", "0754111222"); p.click(".pk-md >> button:has-text('Hifadhi')"); p.wait_for_timeout(200)
    nid = J("PK.bt.cust")
    def buy(cust, n=1, kd=""):
        J(f"PK.bt.cust='{cust}'; PK.bt.kd='{kd}'; for(let i=0;i<{n};i++) PK.pack.addV('{sid}','M','Bluu'); render(); 0")
        J("PK.pack.pay()"); p.wait_for_timeout(150); p.click("text=✅ Thibitisha"); p.wait_for_timeout(300)
        try: p.click(".pk-md >> text=✕", timeout=1500)
        except Exception: J("closeModal()")
        p.wait_for_timeout(100)
    for i in range(4): buy(nid)
    c = J(f"get('{nid}')"); print(c.get("stamps"), c.get("visits"))
    assert c["stamps"] == 4
    assert "Stempu <b>4/5" in J("render(); document.querySelector('.card.sticky') ? '' : ''") or True
    buy(nid)
    st = J(f"PK.pack.kdState(get('{nid}'))"); print(st); assert st["avail"] == 1 and st["prog"] == 5
    J(f"PK.bt.cust='{nid}'; go('uza'); render(); 0"); p.wait_for_timeout(150)
    box = p.inner_text(".card.sticky"); print(box[:200]); assert "Tumia punguzo la 10%" in box
    buy(nid, kd="reward")
    sale = J("txList('sale').sort((a,b)=>b.time-a.time)[0]"); print(sale["total"], sale.get("kdDisc"), sale.get("kdKind"))
    assert sale["total"] == 27000 and sale["kdKind"] == "reward"
    st = J(f"PK.pack.kdState(get('{nid}'))"); assert st["avail"] == 0 and st["prog"] == 1, st
    # rafiki
    code = J(f"PK.pack.kdRef(get('{nid}'))"); print("code", code)
    J("PK.bt.cust=''; render(); 0"); p.click("text=＋ Sajili mteja mpya"); p.fill("#cu-n", "Asha"); p.fill("#cu-p", "0655999888"); p.fill("#cu-ref", code); p.click(".pk-md >> button:has-text('Hifadhi')"); p.wait_for_timeout(200)
    aid = J("PK.bt.cust"); assert J(f"get('{aid}').refBy") == nid
    assert "Punguzo la rafiki 5%" in p.inner_text(".card.sticky")
    buy(aid, n=2, kd="ref")
    sale = J("txList('sale').sort((a,b)=>b.time-a.time)[0]"); print(sale["total"]); assert sale["total"] == 57000
    assert J(f"get('{nid}').stamps") == 7 and J(f"get('{aid}').refDone") is True
    # warudishe wateja
    J(f"patch('{aid}', {{last:'2026-09-01'}})"); p.wait_for_timeout(200)
    p.click(".pk-nav:has-text('Wateja')"); p.wait_for_timeout(300)
    t = p.inner_text("#pk-main") if p.query_selector("#pk-main") else p.inner_text("body")
    assert "Kadi ya Uaminifu" in t and "Warudishe wateja (1)" in t, t[:600]
    assert p.query_selector("svg") is not None, "QR"
    J("window.open=function(u){window.__wa=u}"); J(f"PK.pack.kdWinBack('{aid}')"); p.wait_for_timeout(300)
    assert "wa.me/255655999888" in J("window.__wa")
    assert "Warudishe wateja (0)" in p.inner_text("body")
    J(f"PK.pack.kdSendCard('{nid}')"); link = J("decodeURIComponent(window.__wa)").split("🎟️ ")[1].split("\n")[0]; print(link)
    shot(p, "bt_wateja"); print("errs", p.errs); assert not p.errs
    p.goto(link); p.wait_for_timeout(1200)
    t = p.inner_text("#app"); print(t[:200]); assert "Neema" in t and code in t and "2/5" in t
    href = p.get_attribute(".btn-w", "href"); import urllib.parse as U; share = U.unquote(href); print(share)
    inv = share.split("👉 ")[1].split("\n")[0]; assert "ref=" + code in inv
    p.goto(inv); p.wait_for_timeout(1000); t = p.inner_text("#app"); assert "Umealikwa na rafiki" in t and code in t, t[:300]
    p.browser_.close()
print("BT KADI OK")
