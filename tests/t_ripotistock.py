"""Kipengele "ripotiStock": thamani ya stock iliyopo + historia ya mizigo — Print / PDF / Excel (Dukani na Godown)."""
import os, time
from h import *

M = time.strftime("%Y-%m-")                 # mwezi huu (ripoti ya mizigo inaanza tarehe 1 ya mwezi)
D = M + "01"   # tarehe 1 — isiwe siku ya baadaye (test ilishindwa tarehe 1 ya mwezi)
DATA = {
    "products": [{"id": "p1", "name": "CHAIN KIT TVS", "price": 15000, "buyPrice": 10000},
                 {"id": "p2", "name": "BRAKE SHOE BAJAJ", "price": 9000, "buyPrice": 5000},
                 {"id": "p3", "name": "MIRROR BOXER", "price": 0}],
    "stockItems": [{"id": "g1", "name": "CHAIN KIT TVS", "store": "godown", "category": "Normal"},
                   {"id": "d1", "name": "CHAIN KIT TVS", "store": "dukani", "category": "Normal"},
                   {"id": "d2", "name": "BRAKE SHOE BAJAJ", "store": "dukani", "category": "Normal"},
                   {"id": "d3", "name": "MIRROR BOXER", "store": "dukani", "category": "Sino"},
                   {"id": "d4", "name": "CHAIN KIT TVS OLD", "store": "dukani", "category": "Normal"}],
    "stockMovements": [{"id": "m1", "itemId": "g1", "type": "in", "qty": 50, "price": 10000, "date": D, "supplier": "Kariakoo"},
                       {"id": "m2", "itemId": "d1", "type": "in", "qty": 10, "price": 10000, "date": D, "supplier": "Godown Transfer"},
                       {"id": "m3", "itemId": "d2", "type": "in", "qty": 6, "price": 5000, "date": D, "supplier": "Ally"},
                       {"id": "m4", "itemId": "d2", "type": "out", "qty": 2, "destination": "Sale", "date": D},
                       {"id": "m5", "itemId": "d3", "type": "in", "qty": 3, "date": D, "supplier": "Ally"},
                       {"id": "m6", "itemId": "d1", "type": "in", "qty": 1, "date": D, "supplier": "Marekebisho", "adjust": True},
                       {"id": "m7", "itemId": "d1", "type": "out", "qty": 1, "destination": "Marekebisho", "date": D, "adjust": True},
                       {"id": "m8", "itemId": "d4", "type": "in", "qty": 5, "price": 8000, "date": "2025-01-05", "supplier": "Zamani"},
                       {"id": "m9", "itemId": "d4", "type": "out", "qty": 5, "destination": "Sale", "date": "2025-01-06"}],
}
# maktaba za cdnjs (jsPDF, autotable, SheetJS) zinaigwa — tunanasa kilichotumwa badala ya kupakua faili
STUB_PDF = """window.__out=window.__out||[];window.jspdf={jsPDF:function(o){var d={o:o,t:[],text:function(s){d.t.push(s)},setFontSize:function(){},setTextColor:function(){},
 autoTable:function(a){d.tab=a;d.lastAutoTable={finalY:100}},save:function(f){window.__out.push({kind:'pdf',file:f,orient:o.orientation,text:d.t,head:d.tab.head[0],body:d.tab.body,foot:d.tab.foot[0]})}};return d}};"""
STUB_XLSX = """window.__out=window.__out||[];window.XLSX={utils:{aoa_to_sheet:function(a){return{aoa:a}},book_new:function(){return{}},book_append_sheet:function(wb,ws,n){wb.ws=ws;wb.n=n}},
 writeFile:function(wb,f){window.__out.push({kind:'xlsx',file:f,sheet:wb.n,aoa:wb.ws.aoa})}};"""
def stub(p, offline=False):
    def r(route):
        u = route.request.url
        if offline: return route.abort()
        if "jspdf.umd" in u: return route.fulfill(body=STUB_PDF, content_type="application/javascript")
        if "xlsx" in u: return route.fulfill(body=STUB_XLSX, content_type="application/javascript")
        return route.fulfill(body="", content_type="application/javascript")
    p.route("https://cdnjs.cloudflare.com/**", r)
    p.evaluate("window.__printed=[]; window.print=function(){window.dispatchEvent(new Event('beforeprint')); var r=document.getElementById('print-root'); window.__printed.push(r?r.textContent:''); window.dispatchEvent(new Event('afterprint'))}; 0")   # "; 0": evaluate ingeita function yenyewe
def store(features):
    st = shop_store("rs1", "spea", "", extra={"data": {"settings": {"appPassword": "pw12345"}},
        **{f + "__0": {"part": 0, "of": 1, "items": v} for f, v in DATA.items()}})
    if features is not None: st["shops/rs1"]["features"] = features
    return st
def page(p, pg):
    p.evaluate(f"SESSION_UNLOCKED=true; UI.financialsUnlocked=true; setPage('{pg}')"); p.wait_for_timeout(400)
def out(p): return p.evaluate("window.__out||[]")

with sync_playwright() as pw:
    # 1) imezimwa Kiwandani → hakuna paneli wala vitufe
    p = open_page(pw, "index.html?duka=rs1", store({"ripotiStock": False})); p.wait_for_timeout(1200); page(p, "mainstore")
    assert p.locator("text=Stock Iliyopo na Thamani").count() == 0 and p.locator("text=Toa historia ya mizigo").count() == 0
    print("1. imezimwa: haionekani ✓ | ERRS", p.errs); assert not p.errs; p.browser_.close()

    # 2) duka la zamani (features hazina ufunguo huu) → imewashwa yenyewe
    p = open_page(pw, "index.html?duka=rs1", store({"haririMzigo": True})); p.wait_for_timeout(1200); page(p, "mainstore"); stub(p)
    assert p.locator("text=📊 Stock Iliyopo na Thamani — Dukani").count() == 1
    kp = p.inner_text(".sv-kpis"); print(kp.replace("\n", " | "))
    assert "TSh 120,000" in kp and "TSh 186,000" in kp and "TSh 66,000" in kp    # 10×10,000+4×5,000 | 10×15,000+4×9,000
    p.click("text=📊 Angalia Stock na Thamani"); p.wait_for_timeout(300)
    rows = p.locator(".sv-table tbody tr"); assert rows.count() == 3, rows.count()   # d4 (0) imefichwa
    assert "bidhaa hazina buying price" in p.inner_text("body") and "hazina selling price" in p.inner_text("body")
    shot(p, "ripoti-stock-dukani")
    p.check("text=Onyesha zenye 0"); p.wait_for_timeout(300); assert p.locator(".sv-table tbody tr").count() == 4
    p.uncheck("text=Onyesha zenye 0"); p.wait_for_timeout(300)
    p.fill("#sv-search-dukani", "brake"); p.wait_for_timeout(400); assert p.locator(".sv-table tbody tr").count() == 1
    p.fill("#sv-search-dukani", ""); p.wait_for_timeout(400)
    print("2. paneli + jumla + kutafuta ✓")

    # 3) Stock → PDF, Excel, Print
    p.click(".panel:has-text('Stock Iliyopo na Thamani') >> text=⬇️ PDF"); p.wait_for_timeout(600)
    p.click(".panel:has-text('Stock Iliyopo na Thamani') >> text=⬇️ Excel"); p.wait_for_timeout(600)
    p.click(".panel:has-text('Stock Iliyopo na Thamani') >> text=🖨️ Print"); p.wait_for_timeout(300)
    o = out(p); pdf, xl = o[0], o[1]
    assert pdf["kind"] == "pdf" and pdf["file"].startswith("Stock-Dukani-") and pdf["orient"] == "landscape"
    assert pdf["head"][3] == "Idadi" and len(pdf["body"]) == 3
    b = {r[1]: r for r in pdf["body"]}
    assert b["CHAIN KIT TVS"][3:] == ["10", "10,000", "100,000", "15,000", "150,000"], b["CHAIN KIT TVS"]
    assert b["MIRROR BOXER"][4] == "—" and b["MIRROR BOXER"][5] == "0"
    assert pdf["foot"][5] == "120,000" and pdf["foot"][7] == "186,000"
    assert any("Faida tarajiwa: TSh 66,000" in t for t in pdf["text"])
    assert xl["kind"] == "xlsx" and xl["file"] == pdf["file"][:-4] + ".xlsx" and xl["sheet"] == "Stock"
    data = [r for r in xl["aoa"] if len(r) == 8 and isinstance(r[0], int)]
    assert [r[3] for r in data] == [4, 10, 3] and data[1][5] == 100000            # namba halisi kwenye Excel
    assert ["Faida tarajiwa", 66000] in xl["aoa"]
    pr = p.evaluate("window.__printed")[0]
    assert "Stock Iliyopo na Thamani - Dukani" in pr and "120,000" in pr and "CHAIN KIT TVS" in pr
    assert p.locator(".sr-print").count() == 0                                   # nakala ya print imeondolewa
    print("3. stock → PDF/Excel/Print ✓")

    # 4) Historia ya mizigo (mwezi huu): marekebisho hayaingii, mzigo wa 2025 nje ya kipindi
    t = p.inner_text(".rh-count"); print(t); assert "Mizigo 3" in t and "TSh 130,000" in t   # 10×10,000 + 6×5,000 + (3 bila bei)
    p.click("text=Toa historia ya mizigo >> xpath=.. >> text=⬇️ Excel"); p.wait_for_timeout(600)
    xl = out(p)[-1]; assert xl["sheet"] == "Mizigo" and xl["file"].startswith("Mizigo-Dukani-" + M + "01_")
    rows = [r for r in xl["aoa"] if len(r) == 7 and isinstance(r[0], int)]
    assert sorted(r[2] for r in rows) == ["BRAKE SHOE BAJAJ", "CHAIN KIT TVS", "MIRROR BOXER"]
    assert ["Thamani ya mizigo yote", 130000] in xl["aoa"]
    p.evaluate("UI.rhFrom='2025-01-01'; rerender()"); p.wait_for_timeout(300)
    assert "Mizigo 4" in p.inner_text(".rh-count")
    p.click("text=Toa historia ya mizigo >> xpath=.. >> text=⬇️ PDF"); p.wait_for_timeout(600)
    pdf = out(p)[-1]; assert pdf["orient"] == "portrait" and pdf["body"][0][1] == "2025-01-05" and pdf["foot"][6] == "170,000"
    print("4. historia ya mizigo ✓")

    # 5) Godown
    page(p, "godown"); assert "TSh 500,000" in p.inner_text(".sv-kpis")
    p.evaluate("srExcel('stock','godown')"); p.wait_for_timeout(500); assert out(p)[-1]["file"].startswith("Stock-Godown-")
    print("5. godown ✓")
    # data haijabadilika hata kidogo
    assert p.evaluate("STATE.stockMovements.length") == len(DATA["stockMovements"]) and p.evaluate("qtyOf('d1')") == 10
    print("ERRS", p.errs); assert not p.errs; p.browser_.close()

    # 6) bila internet: PDF inaonya, Excel inatoa CSV
    p = open_page(pw, "index.html?duka=rs1", store(None)); p.wait_for_timeout(1200); page(p, "mainstore"); stub(p, offline=True)
    msgs = []; p.on("dialog", lambda d: (msgs.append(d.message), d.accept()))
    p.evaluate("srPdf('stock','dukani')"); p.wait_for_timeout(600); assert msgs and "internet" in msgs[0]
    with p.expect_download() as dl: p.evaluate("srExcel('stock','dukani')")
    f = dl.value; assert f.suggested_filename.endswith(".csv")
    csv = open(f.path(), encoding="utf-8-sig").read(); assert "CHAIN KIT TVS" in csv and "Faida tarajiwa,66000" in csv
    print("6. bila internet: CSV ✓")
    errs = [e for e in p.errs if "cdnjs" not in e and "ERR_FAILED" not in e]
    print("ERRS", errs); p.browser_.close()
