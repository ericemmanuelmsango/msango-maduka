"""🎟️ Kadi ya uaminifu (duka la mitindo): stempu kwa manunuzi ya 20,000+, zawadi ya 10% baada ya stempu 5,
rafiki (5% + stempu ya ziada kwa aliyemleta), orodha ya kuwarudisha wateja, hati ya umma kadi/ na kadi.html."""
import os
from h import *
QR = "/home/claude/t/node_modules/qrcode-generator/qrcode.js"
with sync_playwright() as pw:
    extra = {}
    st = shop_store("ea1", "mitindo", "", extra=extra)
    st["shops/ea1"]["phone"] = "0613 000 111"
    p = open_page(pw, "index.html?duka=ea1", st); p.wait_for_timeout(2000)
    J = p.evaluate
    if os.path.exists(QR): p.add_script_tag(path=QR)
    assert J("kdOn()") is True
    J("""STATE.products=[{id:'p1',name:'Jeans Slim',price:30000,buyPrice:15000},{id:'p2',name:'Soksi',price:3000,buyPrice:1000}];
         STATE.stockItems=[{id:'a',name:'Jeans Slim',store:'dukani',category:'Wanaume'},{id:'b',name:'Soksi',store:'dukani',category:'Accessories'}];
         STATE.stockMovements=[{id:'m1',itemId:'a',type:'in',qty:50,date:'2026-12-01'},{id:'m2',itemId:'b',type:'in',qty:50,date:'2026-12-01'}];
         invalidateStock(); saveFieldsTogether(['products','stockItems','stockMovements']); setPage('sales'); 0""")
    p.wait_for_timeout(500)
    def sell(phone, name, item, price, qty, ref=None, disc=None, date=None):
        J(f"""UI.saleForm=null; setPage('sales'); renderPage('sales'); var f=UI.saleForm; f.customer={name!r}; f.phone={phone!r};
              {"f.date='"+date+"';" if date else ""}
              f.rows=[{{id:uid(),itemName:{item!r},price:'{price}',qty:'{qty}'}}];
              {"f.kdRef='"+ref+"';" if ref else ""} 0""")
        if disc: J(f"kdUseDisc('{disc}')")
        J("submitSale()"); p.wait_for_timeout(150)
        return J("UI.saleMsg && UI.saleMsg.text")
    html = J("renderPage('sales')")
    assert "Kadi ya Uaminifu" in html and 'id="kd-phone"' in html, "kisanduku cha kadi kwenye Sales"
    assert "Kadi &amp; Wateja" in J("renderShell()") or "Kadi & Wateja" in J("renderShell()")
    # stempu 4 (jeans 30k) + soksi 3k (haipati stempu)
    for i in range(4): print(sell("0754 111 222", "Neema John", "Jeans Slim", 30000, 1))
    m = sell("0754111222", "", "Soksi", 3000, 1); print(m); assert "hakuna stempu" in m
    c = J("kdCustomer('255754111222')"); print({k: c[k] for k in ['name','count','stamps','progress','available']})
    assert c["stamps"] == 4 and c["count"] == 5 and c["available"] == 0 and c["name"] == "Neema John"
    assert J("STATE.sales.filter(s=>s.kdPhone).every(s=>s.customer==='Neema John')"), "jina linajazwa kutoka kadi"
    m = sell("255754111222", "", "Jeans Slim", 30000, 1); print(m); assert "ana punguzo la 10%" in m
    # zawadi: punguzo 10% kwenye 30,000 -> 27,000
    J("UI.saleForm=null; setPage('sales'); renderPage('sales'); UI.saleForm.phone='0754111222'; kdPhoneChanged(); 0")
    assert "Tumia punguzo 10%" in J("renderPage('sales')")
    m = sell("0754111222", "Neema John", "Jeans Slim", 30000, 1, disc="reward"); print(m)
    last = J("STATE.sales[STATE.sales.length-1]"); print(last["sellPrice"], last.get("kdReward"))
    assert last["sellPrice"] == 27000 and last["kdReward"] == 10
    c = J("kdCustomer('255754111222')"); assert c["available"] == 0 and c["progress"] == 1, c
    # rafiki
    code = J("kdRefCode('255754111222')"); print("code", code)
    J(f"UI.saleForm=null; setPage('sales'); renderPage('sales'); UI.saleForm.phone='0655 999 888'; kdPhoneChanged(); UI.saleForm.kdRef='{code}'; 0")
    h2 = J("renderPage('sales')"); assert "Mteja mpya" in h2 and "Tumia punguzo 5%" in h2, h2[h2.find('kd-box'):][:600]
    m = sell("0655999888", "Asha", "Jeans Slim", 40000, 1, ref=code, disc="ref"); print(m)
    last = J("STATE.sales[STATE.sales.length-1]"); assert last["sellPrice"] == 38000 and last["kdRefBy"] == "255754111222", last
    c = J("kdCustomer('255754111222')"); assert c["bonus"] == 1 and c["progress"] == 2, c
    # code mbaya / stock haitoshi -> bei zinarudi
    J("UI.saleForm=null; setPage('sales'); renderPage('sales'); var f=UI.saleForm; f.phone='0754111222'; f.rows=[{id:'r9',itemName:'Jeans Slim',price:'30000',qty:'999'}]; f.kdDisc={kind:'reward',pct:10}; submitSale(); 0")
    assert J("UI.saleForm.rows[0].price") == "30000", "bei imerudi baada ya kushindwa"
    # namba mbaya
    J("UI.saleForm=null; setPage('sales'); renderPage('sales'); var f=UI.saleForm; f.phone='12345'; f.rows=[{id:'r8',itemName:'Soksi',price:'3000',qty:'1'}]; submitSale(); 0")
    assert "si sahihi" in J("UI.saleMsg.text")
    # hati ya umma
    p.wait_for_timeout(300)
    pub = {k: v for k, v in store(p).items() if k.startswith("kadi/")}
    print(list(pub))
    cid = J("kdCardId('255754111222')"); doc = pub["kadi/ea1_" + cid]; print(doc)
    assert doc["name"] == "Neema" and doc["stamps"] == 2 and doc["tail"] == "222" and "255754111222" not in str(doc)
    # win-back: mteja wa zamani
    old = sell("0711 222 333", "Juma", "Jeans Slim", 25000, 1, date="2026-09-01")
    kp = J("setPage('kadi'); renderPage('kadi')")
    assert "Juma" in kp.split("Warudishe wateja")[1].split("Wateja wa kadi")[0] and "Neema" not in kp.split("Warudishe wateja")[1].split("Wateja wa kadi")[0]
    assert "<svg" in kp, "QR ya kaunta"
    J("window.open=function(u){window.__wa=u}; kdWinBack('255711222333')")
    assert "wa.me/255711222333" in J("window.__wa") and "kadi.html" in J("decodeURIComponent(window.__wa)")
    kp = J("renderPage('kadi')"); assert "Juma" not in kp.split("Warudishe wateja")[1].split("Wateja wa kadi")[0], "ameondoka kwa siku 30"
    info = store(p).get("kadi/ea1_info"); print(info); assert info and info["phone"] == "255613000111"
    link = J("kdCardLink('255754111222')"); print(link)
    J("kdSetShopPhone('0613 122 700')"); join = J("kdJoinLink()"); assert "&d=" in join and "&d=" in link
    print("errs", p.errs); assert not [e for e in p.errs if "qrcode" not in e]
    shot(p, "kadi_page")
    p.browser_.close()

    # kadi.html — mteja (hakuna kuingia)
    st2 = dict(st); st2.update(pub); st2["kadi/ea1_info"] = info
    p = open_page(pw, "kadi.html?duka=ea1&k=" + cid, st2, email=None, w=400, h=860, mobile=True); p.wait_for_timeout(1200)
    t = p.inner_text("#app"); print(t[:300]); assert "Neema" in t and "2/5" in t and code in t
    shot(p, "kadi_card")
    p.goto(BASE + "kadi.html?duka=ea1"); p.wait_for_timeout(1000)
    t = p.inner_text("#app"); assert "Jiunge" in t; shot(p, "kadi_join")
    # bila hati za cloud (rules hazijabadilishwa): data ya link inatosha
    p.goto(link.replace("http://localhost:8799/", BASE)); p.wait_for_timeout(1200)
    st3 = {k: v for k, v in st.items() if not k.startswith("kadi/")}
    t = p.inner_text("#app"); assert "Neema" in t and code in t, t[:200]
    p.goto(join.replace("http://localhost:8799/", BASE)); p.wait_for_timeout(1000)
    assert "Jiunge kupitia WhatsApp" in p.inner_text("#app")
    print("errs", p.errs); assert not p.errs
    p.browser_.close()
    # bila hati za cloud kabisa (rules za zamani): kadi inasomwa kutoka link
    p = open_page(pw, link.replace("http://localhost:8799/", ""), shop_store("ea1", "mitindo", ""), email=None, w=400, h=860, mobile=True); p.wait_for_timeout(1200)
    t = p.inner_text("#app"); assert "Neema" in t and code in t and "2/5" in t, t[:200]
    p.goto(BASE + join.replace("http://localhost:8799/", "")); p.wait_for_timeout(1000)
    assert "Jiunge kupitia WhatsApp" in p.inner_text("#app") and "Duka la Mitindo" in p.inner_text("#app")
    p.browser_.close()
    # duka la spea halina kadi
    p = open_page(pw, "index.html?duka=sp3", shop_store("sp3", "spea", "")); p.wait_for_timeout(1500)
    assert p.evaluate("kdOn()") is False and "Kadi ya Uaminifu" not in p.evaluate("setPage('sales'); renderPage('sales')")
    p.browser_.close()
print("KADI OK")
