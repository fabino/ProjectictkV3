import React from 'react';

export default function Terms() {
  return (
    <div className="max-w-5xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100 mb-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-4">Všeobecné obchodné podmienky</h1>
      
      <div className="prose prose-brand max-w-none text-gray-600 leading-relaxed space-y-8">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">I. Vymedzenie základných pojmov</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-800">1.1. Prevádzkovateľ</h3>
              <p>
                Prevádzkovateľom sa rozumie obchodná spoločnosť Spoločnosť renders s.r.o., so sídlom Lúky 1136/70, Vráble, IČO 54011302, zapísaná v Obchodnom registri Okresného súdu Nitra, oddiel Sro, vložka číslo 55158/N, ktorá:
              </p>
              <ul className="list-disc ml-6 mt-2">
                <li>v súlade so zákonom č. 22/2004 Z. z. o elektronickom obchode a o zmene a doplnení zákona č. 128/2002 Z. z. o štátnej kontrole vnútorného trhu vo veciach ochrany spotrebiteľa a o zmene a doplnení niektorých zákonov v znení zákona č. 284/2002 Z. z. (ďalej aj ako „zákon č. 22/2004 Z. z.") je poskytovateľom služieb informačnej spoločnosti</li>
                <li>v súlade so zákonom č. 102/2014 Z.z. o ochrane spotrebiteľa pri predaji tovaru alebo poskytovaní služieb na základe zmluvy uzavretej na diaľku alebo zmluvy uzavretej mimo prevádzkových priestorov predávajúceho a o zmene a doplnení niektorých zákonov (ďalej aj ako „zákon č. 102/2014 Z.z.") poskytovateľom služieb špecifikovaných v bode 1.7 týchto VOP a prevádzkovateľom platformy podľa bodu 1.4 na základe zmluvy uzavretej na diaľku</li>
              </ul>
              <p className="mt-2"><strong>Emailová adresa:</strong> info.renders@proton.me</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.2. Webové rozhraní</h3>
              <p>Webové rozhraní www.projectick.online sa rozumie webové rozhranie, na ktorom je umiestnené technologické riešenie na využívanie služieb podľa bodu 1.7.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.3. Samostatné webové rozhraní</h3>
              <p>Samostatné webové rozhraní sa rozumie samostatné webové rozhranie, ktoré je vytvorené pre konkrétne účely, patriy prevádzkovateľovi a je na ňom umiestnené technologické riešenie na využívanie služieb podľa bodu 1.7.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.4. Platforma</h3>
              <p>Platformou sa rozumie technologické riešenie umiestnené na webovom rozhraní www.projectick.online a technologické riešenie umiestnené na samostatnom webovom rozhraní. Platforma umožňuje:</p>
              <ul className="list-disc ml-6 mt-2">
                <li>poskytovanie služieb užívateľovi podľa bodu 1.7</li>
                <li>vytvorenie užívateľského účtu</li>
                <li>zabezpečenie vzájomnej on-line komunikácie</li>
                <li>prihlásenie</li>
                <li>prenos dát a iných služieb s tým súvisiacich</li>
              </ul>
              <p className="mt-2">Platforma zároveň vytvára právne prostredie a poriadok umožňujúci vznik zmluvných vzťahov medzi Prevádzkovateľom a Užívateľom.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.5. Užívateľ</h3>
              <p>Užívateľom je osoba, ktorá využíva niektorú zo služieb špecifikovaných v bode 1.7 týchto VOP a komunikuje s prevádzkovateľom prostredníctvom platformy alebo prostredníctvom telefonickej alebo e-mailovej komunikácie za účelom zabezpečenia služby podľa bodu 1.7.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.6. Služba</h3>
              <p>Službou sa rozumie:</p>
              <ol className="list-[lower-alpha] ml-6 mt-2">
                <li>zabezpečenie a vytvorenie užívateľského konta na webovom rozhraní</li>
                <li>zabezpečenie prihlásenia</li>
                <li>sprístupnenie zvukových, obrazových a zvukovo-obrazových záznamov</li>
              </ol>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.7. Škoda spôsobená prevádzkovateľovi</h3>
              <p>Škoda spôsobená prevádzkovateľovi sa na účely týchto VOP považuje, okrem iného, aj pokuta alebo sankcia, ktorá bude prevádzkovateľovi uložená orgánom verejnej moci, najmä, nie však výlučne, orgánom dozoru v zmysle zákona č. 362/2011 Z.z., zákona č. 147/2001 Z.z., v dôsledku porušenia povinnosti užívateľa a užívateľa odborníka vyplývajúcich im z týcht VOP.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.8. Zmluva o službe (Zmluva)</h3>
              <p>Zmluvou o službe alebo Zmluvou sa rozumie zmluva uzavretá na diaľku v zmysle zákona č. 102/2014 Z.z., ktorá je uzavretá medzi prevádzkovateľom a užívateľom prostredníctvom jedného alebo viacerých prostriedkov diaľkovej komunikácie na diaľku, využitím webového rozhrania, elektronickej pošty, pošty alebo telefónu.</p>
              <p className="mt-2">Užívateľ záväzne vyhlasuje, že bol ešte pred uzavretím zmluvy o službe v zmysle ustanovenia § 3 ods. 4 zákona č. 102/2014 Z.z. jasne a zrozumiteľne informovaný o charaktere služby a o ostatných dátach požadovaných uvedeným ustanovením zákona a ďalej bol Užívateľ poučený o uplatnení práva spotrebiteľa na odstúpenie od zmluvy o službe uvedeného v článku VI týchto VOP.</p>
              <p className="mt-2">Predmetom zmluvy o službe je záväzok prevádzkovateľa poskytnúť službu v súlade s VOP a záväzok užívateľa poskytnúť prevádzkovateľovi súčinnosť potrebnú pre poskytnutie Služby podľa týchto VOP, a to predovšetkým podľa bodu 3.5.</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.9. VOP</h3>
              <p>VOP sú tieto Všeobecné obchodné podmienky prevádzkovateľa pre poskytovanie služieb uverejnené na webovom portáli www.projectick.online, ako aj na samostatnom webovom rozhraní.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">II. Úvodné ustanovenia a predmet Služby</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-800">2.1. Poskytovanie služieb</h3>
              <p>Prevádzkovateľ poskytuje služby podľa bodu 1.7 užívateľom na základe týchto VOP. Prípadné odlišné podmienky alebo vedľajšie dojednania sú možné iba v prípade ich výslovnej písomnej akceptácie prevádzkovateľom.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">2.2. Ponuky služieb</h3>
              <p>Akékoľvek ponuky služieb prevádzkovateľa sú voľné a nezáväzné. Predloženie ponuky nezaväzuje prevádzkovateľa k prijatiu objednávky. Prevádzkovateľ taktiež nie je povinný prijať zaslanú objednávku.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">2.3. Objednávka užívateľa</h3>
              <p>Objednávkou užívateľa sa rozumie objednanie služby uskutočnené postupom podľa článku III a článku IV týchto VOP.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">2.4. Súhlas s VOP</h3>
              <p>Objednaním služby užívateľ vyjadruje plný a bezvýhradný súhlas s týmito VOP. VOP sa na zmluvný vzťah prevádzkovateľa a užívateľa vzťahujú v plnom rozsahu, ak nie je v týchto VOP uvedené inak.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">2.5. Elektronická komunikácia</h3>
              <p>Objednaním služby dáva užívateľ súhlas na elektronickú komunikáciu v súlade s elektronickou komunikáciou podľa § 62 ods. 2 zákona č. 351/2011 Z. z. v spojení s § 3 ods. 3 zákona č. 147/2001 Z.z. a podľa § 4 ods. 6 zákona č. 22/2004 Z.z.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">III. Vytvorenie užívateľského účtu</h2>
          <div className="space-y-4">
            <p><strong>3.1. Registrácia na webovom rozhraní:</strong> Na objednanie služby poskytovanej na webovom rozhraní www.projectick.online je v prvom kroku potrebné vytvorenie užívateľského účtu. Vytvorenie užívateľského účtu je bezplatné. Následne je potrebné postupovať podľa článku IV týchto VOP.</p>
            <p><strong>3.2. Samostatné webové rozhranie:</strong> Na objednanie služby poskytovanej na samostatnom webovom rozhraní, ktoré je vytvorené pre konkrétne podujatie, nie je potrebné vytvorenie užívateľského účtu a je potrebné postupovať podľa článku IV týchto VOP.</p>
            <p><strong>3.3. Vytvorenie účtu:</strong> Užívateľský účet si užívateľ vytvorí kliknutím na políčko „Zaregistrujte sa" a následne je potrebné vyplniť registračný formulár.</p>
            <p><strong>3.4. Súhlas s podmienkami:</strong> Pre registráciu je nevyhnutné vyznačiť súhlas s VOP a oboznámenie sa so Zásadami spracovania osobných dátov.</p>
            <p><strong>3.5. Overenie e-mailovej adresy:</strong> Po vykonaní registrácie je na e-mail užívateľa doručený notifikačný e-mail za účelom overenia e-mailovej adresy s overovacím URL linkom. Kliknutím na tento URL link a presmerovaním na určenú lokalitu na stránke projectick.online je potrebné zadať vaše pracovné dáta a dokončiť registráciu.</p>
            <p><strong>3.6. Použitie služieb:</strong> Po úspešnej registrácii má registrovaný užívateľ možnosť objednávať a využívať služby poskytované na webovom rozhraní www.projectick.online.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">IV. Objednanie a využívanie služieb</h2>
          <div className="space-y-4">
            <p><strong>4.1. Objednanie služby:</strong> Objednaním služby rozumieme prihlásenie na portál www.projectick.online.</p>
            <p><strong>4.2. Prihlasovací formulár:</strong> Objednanie služby sa uskutočňuje prostredníctvom prihlasovacieho formulára zverejneného na platforme webové rozhranie www.projectick.online alebo samostatné webové rozhranie. Prihlasovací formulár je vytvorený a zverejnený pre každú službu samostatne.</p>
            <p><strong>4.3. Rozsah zabezpečenia služby:</strong> Pri jednotlivých službách, ktoré prevádzkovateľ zabezpečuje, môže byť iný rozsah zabezpečenia služby.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">V. Platobné podmienky a zrušenie služby</h2>
          <div className="space-y-4">
            <p><strong>5.1. Informovanie o cene:</strong> Prevádzkovateľ je povinný užívateľa pred objednaním akejkoľvek služby poskytovanej prostredníctvom webového rozhrania alebo webovej podstránky informovať o tom, či sa daná služba poskytuje odplatne alebo bezodplatne a pokiaľ sa poskytuje odplatne, je povinný ho informovať o cene objednávanej služby.</p>
            <p><strong>5.2. Zľavy a bezplatné služby:</strong> Prevádzkovateľ je oprávnený poskytovať užívateľom zľavy na jednotlivé služby, prípadne ich na základe svojho uváženia poskytnúť aj bezplatne.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VI. Zásady používania platformy</h2>
          <div className="space-y-4">
            <p><strong>6.1. Používanie platformy v súlade s VOP:</strong> Užívatelia sú povinní používať platformu len na účel, ktorý vyplýva z VOP a v súlade so všeobecne záväznými právnymi predpismi a týmito VOP.</p>
            <p><strong>6.2. Zodpovednosť za konanie užívateľov:</strong> Prevádzkovateľ nenesie zodpovednosť za konanie užívateľov/užívateľov odborníkov tejto platformy, ktorým dochádza k porušovaniu povinností vyplývajúcich z ustanovení týchto VOP. Porušenie povinností špecifikovaných v týchto VOP je považované za podstatné porušenie zmluvných vzťahov a je dôvodom pre odstúpenie od zmluvy a prípadného vyvodenia iných právnych krokov.</p>
            <p><strong>6.3. Poskytnutie pravdivých informácií:</strong> Užívatelia sú povinní poskytnúť pravdivé a úplné informácie, a to tak, aby mohol prevádzkovateľ riadne poskytnúť požadovanú službu.</p>
            <p><strong>6.4. Komunikácia tretích osôb:</strong> Prevádzkovateľ nezodpovedá za komunikáciu tretích osôb v mene užívateľa. Treťou osobou je fyzická osoba, ktorá využíva služby alebo s prevádzkovateľom komunikuje v mene, na účet a na zodpovednosť užívateľa.</p>
            <p><strong>6.5. Oboznámenie s VOP:</strong> Užívateľ je povinný sa riadne oboznámiť s týmito všeobecnými obchodnými podmienkami a zaväzuje sa ich platné znenie dodržiavať. Prevádzkovateľ nezodpovedá za ujmu spôsobenú nesprávnym použitím webového rozhrania v rozpore s týmito VOP.</p>
            <p><strong>6.6. Náhrada škody:</strong> Užívateľ je povinný a zaväzuje sa nahradiť prevádzkovateľovi po požiadaní písomne alebo elektronicky všetku škodu, ktorá bude prevádzkovateľovi spôsobená porušením ktorejkoľvek povinnosti vyplývajúcej užívateľovi podľa týchto VOP.</p>
            <p><strong>6.7. Údržba platformy:</strong> Prevádzkovateľ si vyhradzuje právo vykonávať údržbu platformy. O vykonávaní údržby je prevádzkovateľ povinný vás informovať.</p>
            <p><strong>6.8. Autorské práva:</strong> Autorské práva a iné práva, vrátane avšak nie výlučne práva priemyselného vlastníctva, chránace a vzťahujúce sa na názov služby a jej koncepciu, akékoľvek obchodné značky, ochranné známky, databázy, grafické prvky, texty akokoľvek použité v rámci platformy a/alebo webového portálu prevádzkovateľa, softvér platformy vrátane loga, ako aj kompozície a zloženie týchto prvkov, náležia a patria prevádzkovateľovi.</p>
            <p><strong>6.9. Zákaz používania prvkov platformy:</strong> Užívateľom platformy je zakázané používať názov platformy, jej koncepciu, databázy, grafiku a jej usporiadanie a zloženie, rovnako ako ochranné známky, na ktoré sa vzťahujú práva prevádzkovateľa, s výnimkou prípadov výslovne stanovených v týchto VOP alebo s predchádzajúcim písomným a výslovným súhlasom prevádzkovateľa.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VII. Odstúpenie od Zmluvy a ďalšie spôsoby jej ukončenia</h2>
          <div className="space-y-4">
            <p><strong>7.1. Trvanie zmluvného vzťahu:</strong> Zmluvný vzťah medzi prevádzkovateľom a užívateľom sa uzatvára na dobu určitú v zmysle bodu 2.3 týchto VOP.</p>
            <p><strong>7.2. Ukončenie výpoveďou:</strong> Zmluvný vzťah medzi prevádzkovateľom a užívateľom automaticky zanikne výpoveďou ktorejkoľvek strany, a to momentom doručenia výpovede druhej strane.</p>
            <p><strong>7.3. Zánik práv a povinností:</strong> Ukončením zmluvy zaniknú všetky práva a povinnosti prevádzkovateľa a užívateľa podľa zmluvy o službe, resp. týchto VOP s výnimkou tých, ktoré podľa zmluvy o službe alebo VOP vzhľadom na svoju povahu majú trvať aj po ukončení zmluvného vzťahu.</p>
            <p><strong>7.4. Odstúpenie podľa právnych predpisov:</strong> Prevádzkovateľ a užívateľ môžu tiež od zmluvy odstúpiť v súlade s príslušnými ustanoveniami platných právnych predpisov Slovenskej republiky.</p>
            <p><strong>7.5. Právo užívateľa na odstúpenie:</strong> Užívateľ je oprávnený odstúpiť od zmluvy o službe bez uvedenia dôvodu do 14 dní odo dňa jej uzatvorenia. Aby bola dodržaná lehota pre odstúpenie, postačuje odoslať oznámenie o uplatnení práva odstúpiť od zmluvy pred uplynutím tejto lehoty. Pre účely uplatnenia práva na odstúpenie musí užívateľ o svojom rozhodnutí odstúpiť od zmluvy informovať prevádzkovateľa formou jednoznačného prehlásenia (napr. dopisu zaslaného prostredníctvom prevádzkovateľa poštových služieb alebo e-mailu).</p>
            <p><strong>7.6. Právo prevádzkovateľa na odstúpenie:</strong> Prevádzkovateľ je ďalej oprávnený od zmluvy odstúpiť zásadne vždy vtedy, ak podľa zodpovedného posúdenia prevádzkovateľa porušil užívateľ svoje povinnosti a záväzky obsiahnuté v týchto VOP alebo v zmluve podstatným spôsobom.</p>
            <p><strong>7.7. Súhlas so začatím poskytovania služby:</strong> Užívateľ berie na vedomie a súhlasí, že akceptáciou týchto VOP udeľuje súhlas so začatím poskytovania služby pred uplynutím lehoty na odstúpenie od zmluvy o službe a v prípade plného poskytnutia služby užívateľ stráca právo na odstúpenie od tejto zmluvy.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VIII. Práva z vadného plnenia a reklamácie</h2>
          <div className="space-y-4">
            <p><strong>8.1. Právo na reklamáciu:</strong> Prevádzkovateľ vyvíja maximálne úsilie, aby boli užívatelia s poskytovaním služby spokojní. Užívatelia sú oprávnení vzniesť akékoľvek sťažnosti na poskytnutie služby (ďalej len „reklamácia"), a to bez zbytočného odkladu po poskytnutí služby, najneskôr však v priebehu 30 dní odo dňa, keď bola služba užívateľovi poskytnutá.</p>
            <p><strong>8.3. Podanie reklamácie:</strong> V prípade ak služba nebola poskytnutá v súlade s týmito VOP, má užívateľ právo službu reklamovať u prevádzkovateľa. Za týmto účelom sa môže užívateľ na prevádzkovateľa obrátiť prostredníctvom niektorého z kontaktných údajov uvedených v bode 1.1.</p>
            <p><strong>8.5. Vybavenie reklamácie:</strong> Prevádzkovateľ najneskôr do 30 dní odo dňa uplatnenia reklamácie túto vybavuje a vydá potvrdenie o vybavení reklamácie.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">IX. Ochrana osobných dátov</h2>
          <p>Ochrana osobných dátov je riešená samostatným dokumentom v sekcii „Podmienky spracovania osobných dátov".</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">X. Záverečné ustanovenia</h2>
          <div className="space-y-4">
            <p><strong>10.1. Rozhodné právo:</strong> Zmluvný vzťah medzi prevádzkovateľom a užívateľom sa riadi právom Slovenskej republiky.</p>
            <p><strong>10.2. Riešenie sporov:</strong> Prípadné spory medzi sebou sa prevádzkovateľ a užívateľ zaväzujú riešiť predovšetkým zmierom a vzájomnou dohodou. Pokiaľ tento spôsob riešenia zlyhá a/alebo pokiaľ sa užívateľ a prevádzkovateľ nedohodnú inak, na riešenie prípadných súdnych sporov budú príslušné súdy Slovenskej republiky.</p>
            <p><strong>10.5. Zmena VOP:</strong> Prevádzkovateľ si vyhradzuje právo na zmenu týchto VOP. Zmeny VOP sú účinné dňom umiestnenia nového znenia VOP na webový portál poskytovateľa www.projectick.online.</p>
            <p><strong>10.6. Účinnosť:</strong> Tieto VOP sú platné a účinné od <strong>1.4.2026</strong>.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
