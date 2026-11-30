"""Ofisi → malipo: siku zinalingana na kiasi (hakuna mwezi wa bure kwa malipo kidogo), kuondoa malipo kunarudisha siku nyuma."""
from h import *

with sync_playwright() as pw:
    now = time.time() * 1000
    st = shop_store("sp1", "spea")
    st["shops/sp1"].update({"monthly": 30000, "edition": "duka", "clientId": "c1", "paidUntil": now - DAY})
    st["clients/c1"] = {"id": "c1", "name": "Duka la Spea", "stage": "trial", "shopCode": "sp1", "payments": [], "addons": []}
    p = open_page(pw, "ofisi.html", st, email=ADMIN); p.wait_for_timeout(1200)
    p.on("dialog", lambda d: d.accept())
    until = lambda: p.evaluate("SHOPS.sp1.paidUntil")
    days = lambda: round((until() - time.time() * 1000) / DAY)
    # nusu ya ada → siku 15 tu (zamani ilitoa mwezi mzima)
    assert p.evaluate("payDays(S.clients.c1,15000)") == 15
    assert p.evaluate("payDays(S.clients.c1,60000)") == 60
    p.evaluate("""(async()=>{ const pid=uid(); upd('c1',x=>x.payments.push({id:pid,month:'2026-11',amount:15000,date:'2026-11-30',method:'M-Pesa'})); await payExtend(S.clients.c1,15000,pid); })()""")
    p.wait_for_timeout(600)
    d1 = days(); print("baada ya 15,000:", d1); assert 14 <= d1 <= 15, d1
    pay = p.evaluate("S.clients.c1.payments[0]"); print(pay); assert pay["days"] == 15 and pay["shopCode"] == "sp1"
    # huduma ya kila mwezi (20,000) inaongeza ada: 50,000 = mwezi 1, si miezi 1.66
    p.evaluate("upd('c1',x=>x.addons.push({name:'Msaidizi',price:20000,kind:'month',svc:'msaidiziSms'}))"); p.wait_for_timeout(300)
    assert p.evaluate("payDays(S.clients.c1,50000)") == 30
    # kuondoa malipo → siku 15 zinarudi nyuma
    p.evaluate("payRemove(S.clients.c1, S.clients.c1.payments[0].id)"); p.wait_for_timeout(600)
    d2 = days(); print("baada ya kuondoa:", d2); assert d2 <= 0, d2
    assert p.evaluate("S.clients.c1.payments.length") == 0
    # quickpay mwezi uliokwisha lipwa wote haiongezi siku
    p.evaluate("upd('c1',x=>{x.addons=[];x.payments.push({id:'z',month:payMonth,amount:30000,date:'2026-11-30',method:'M-Pesa'})})"); p.wait_for_timeout(300)
    before = until()
    p.evaluate("(()=>{const b=document.createElement('button');b.dataset.act='quickpay';b.dataset.id='c1';document.body.appendChild(b);b.click();})()"); p.wait_for_timeout(600)
    assert until() == before, "quickpay iliongeza siku kwa mwezi uliolipwa"
    assert p.evaluate("S.clients.c1.payments.length") == 1
    print("ERRS", p.errs); assert not p.errs; p.browser_.close()
print("MALIPO OK")
