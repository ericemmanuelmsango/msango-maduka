"""Kifaa kilichoachwa wazi kinapata toleo jipya: kinajifungua upya kikiwa salama tu (si katikati ya mauzo)."""
from h import *

with sync_playwright() as pw:
    st = shop_store("sp1", "spea", extra={"data": {"settings": {"appPassword": "pw12345"}}})
    p = open_page(pw, "pos.html?duka=sp1", st); p.wait_for_timeout(1000)
    assert p.evaluate("DUKA_BUILD") == open(os.path.join(ROOT, "version.json")).read().split('"build":"')[1].split('"')[0], "version.json na DUKA_BUILD hazilingani"
    # toleo sawa → hakuna kinachotokea
    p.evaluate("dukaCheckBuild()"); p.wait_for_timeout(500)
    assert p.evaluate("_dukaNewBuild") is None
    # seva ina toleo jipya
    FAKEV = """(()=>{const _f=window.fetch; window.fetch=(u,o)=>String(u).startsWith('version.json')?Promise.resolve(new Response(JSON.stringify({build:'2099-01-01x'}))):_f(u,o);})()"""
    p.add_init_script(FAKEV); p.evaluate(FAKEV)
    p.evaluate("window.__reloads=0; U.cart=[{itemId:'a',qty:1}]; _dukaTouched=Date.now()-600e3")
    p.evaluate("dukaCheckBuild()"); p.wait_for_timeout(500)
    # kikapu kina bidhaa → haijifungui upya, inaonyesha kitufe cha kusasisha
    assert p.evaluate("_dukaNewBuild") == "2099-01-01x"
    assert p.evaluate("!!document.getElementById('duka-upd')"), "kitufe cha Sasisha hakikuonekana"
    assert p.evaluate("typeof U!=='undefined' && U.cart.length===1"), "ilijifungua upya katikati ya mauzo"
    # mtumiaji anagusa sasa hivi → haijifungui upya hata kikapu kikiwa tupu
    p.evaluate("U.cart=[]; _dukaTouched=Date.now(); dukaMaybeReload()"); p.wait_for_timeout(400)
    assert p.evaluate("typeof U!=='undefined' && _dukaNewBuild==='2099-01-01x'"), "ilijifungua upya wakati mtu anatumia"
    # hakuna aliyegusa kwa dakika 2 + kikapu tupu → inajifungua upya
    p.evaluate("window.__marker=1; _dukaTouched=Date.now()-600e3; dukaMaybeReload()"); p.wait_for_timeout(1500)
    assert p.evaluate("typeof window.__marker==='undefined'"), "haikujifungua upya"
    # baada ya kujifungua, seva bado inatoa toleo hilo hilo (cache) → haizunguki mfululizo
    p.wait_for_timeout(800); p.evaluate("window.__marker2=1; dukaCheckBuild()"); p.wait_for_timeout(800)
    assert p.evaluate("window.__marker2===1"), "inajifungua upya mfululizo"
    print("ERRS", p.errs); assert not p.errs; p.browser_.close()
print("SASISHA OK")
