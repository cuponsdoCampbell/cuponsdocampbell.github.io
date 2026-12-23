import XCTest
final class Prova: XCTestCase {
  let pasta = "/tmp/prints"; var n = 0
  let us = (try? String(contentsOfFile: "/tmp/prints/id.txt", encoding: .utf8))?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
  func diz(_ s: String) { let t = "[\(Date().formatted(date: .omitted, time: .standard))] \(s)\n"; if let h = FileHandle(forWritingAtPath: pasta + "/diario.txt") { h.seekToEndOfFile(); h.write(t.data(using: .utf8)!); h.closeFile() } else { try? t.write(toFile: pasta + "/diario.txt", atomically: true, encoding: .utf8) } }
  func foto(_ s: String) { n += 1; try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(pasta)/\(String(format: "%02d", n))-\(s).png")) }
  func arvore(_ a: XCUIApplication, _ s: String) { try? a.debugDescription.write(toFile: "\(pasta)/arvore-\(s).txt", atomically: true, encoding: .utf8) }
  func acha(_ a: XCUIApplication, _ nomes: [String], _ espera: Double = 5, contem: Bool = false) -> XCUIElement? {
    let p = contem ? NSCompoundPredicate(orPredicateWithSubpredicates: nomes.map { NSPredicate(format: "label CONTAINS[c] %@ OR identifier CONTAINS[c] %@", $0, $0) }) : NSPredicate(format: "label IN %@ OR identifier IN %@", nomes, nomes)
    let fim = Date().addingTimeInterval(espera)
    repeat { let q = a.descendants(matching: .any).matching(p); let c = q.count; if c > 0 { for i in stride(from: min(c, 8) - 1, through: 0, by: -1) { let e = q.element(boundBy: i); if e.exists && e.isHittable { return e } } }; usleep(500000) } while Date() < fim
    return nil }
  func toca(_ a: XCUIApplication, _ nomes: [String], _ espera: Double = 5, contem: Bool = false, rola: Int = 0) -> Bool {
    for i in 0...rola { if let e = acha(a, nomes, i == 0 ? espera : 1, contem: contem) { diz("toca \(e.label) | \(e.identifier)"); e.tap(); return true }; if i < rola { a.swipeUp() } }
    diz("NAO ACHEI \(nomes)"); return false }
  func testFluxo() throws {
    continueAfterFailure = true
    let app = XCUIApplication(bundleIdentifier: us); app.launch(); sleep(5); foto("userscripts"); arvore(app, "userscripts")
    let aj = XCUIApplication(bundleIdentifier: "com.apple.Preferences"); aj.launch(); sleep(3); foto("ajustes")
    if !toca(aj, ["Apps", "com.apple.settings.apps"], 3, rola: 6) { _ = toca(aj, ["Safari"], 2, rola: 8) }
    sleep(2); foto("ajustes-apps")
    _ = toca(aj, ["Safari", "com.apple.mobilesafari"], 3, rola: 4); sleep(2); foto("ajustes-safari"); arvore(aj, "safari")
    _ = toca(aj, ["Extensions", "Extensões", "WEB_EXTENSIONS"], 3, rola: 4); sleep(2); foto("extensoes"); arvore(aj, "extensoes")
    _ = toca(aj, ["Userscripts"], 3, contem: true); sleep(2); foto("extensao"); arvore(aj, "extensao")
    let s = aj.switches.allElementsBoundByIndex; diz("chaves \(s.count): " + s.map { "\($0.label)=\($0.value ?? "")" }.joined(separator: "; "))
    if let c = s.first, "\(c.value ?? "")" != "1" { c.coordinate(withNormalizedOffset: CGVector(dx: 0.93, dy: 0.5)).tap(); sleep(2) }
    foto("ligada"); arvore(aj, "ligada")
    if toca(aj, ["All Websites", "Todos os Sites", "Outros Sites", "All Other Websites"], 3, contem: true, rola: 2) { sleep(2); foto("sites"); arvore(aj, "sites"); _ = toca(aj, ["Allow", "Permitir"], 3); sleep(1); foto("sites-permitir") }
    let sf = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); sf.launch(); sleep(4); foto("safari")
    _ = toca(sf, ["Continue", "Continuar"], 2); sf.open(URL(string: "https://cuponsdocampbell.github.io/iphone/cupons.user.js")!); sleep(12); foto("instalar"); arvore(sf, "instalar")
    if acha(sf, ["Install"], 4) == nil { _ = toca(sf, ["PageFormatMenuButton", "Page Menu", "Page Settings", "Ajustes da Página"], 3); sleep(3); foto("menu"); arvore(sf, "menu"); _ = toca(sf, ["Userscripts"], 3, contem: true); sleep(5); foto("janela"); arvore(sf, "janela") }
    _ = toca(sf, ["Install"], 5); sleep(5); foto("instalado"); arvore(sf, "instalado")
    if !toca(sf, ["Done", "OK", "Concluído", "Close", "Fechar"], 2) { sf.swipeDown() }
    sleep(1); foto("fechou")
    sf.open(URL(string: "https://www.quemdisseberenice.com.br/sacola/?skus=Q90510")!); for i in 1...7 { sleep(6); foto("loja\(i)") }
    arvore(sf, "loja")
    let t = sf.staticTexts.allElementsBoundByIndex.prefix(400).map { $0.label }.filter { $0.range(of: "cupom|BEMVINDO|R\\$", options: [.regularExpression, .caseInsensitive]) != nil }; diz("textos: " + t.joined(separator: " | "))
  }
}
