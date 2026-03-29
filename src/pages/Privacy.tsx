import React from 'react';

export default function Privacy() {
  return (
    <div className="max-w-5xl mx-auto bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100 mb-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-4">Podmienky spracovania osobných údajov</h1>
      
      <div className="prose prose-brand max-w-none text-gray-600 leading-relaxed space-y-8">
        <p>
          Spoločnosť renders s.r.o. (ďalej ako „prevádzkovateľ" alebo „renders s.r.o.") v súlade s Nariadením Európskeho parlamentu a Rady (EÚ) č. 2016/679 o ochrane fyzických osôb pri spracúvaní osobných údajov a o voľnom pohybe takýchto údajov, ktorým sa zrušuje smernica 95/46/ES (všeobecné nariadenie o ochrane údajov) a na základe § 19 ods. 1 zákona č. 18/2018 Z. z. poskytuje informácie týkajúce sa pravidiel spracovania osobných údajov.
        </p>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">I. Vysvetlenie základných pojmov a podanie základných informácií</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-800">1.1. Identifikačné údaje prevádzkovateľa informačného systému</h3>
              <ul className="list-none space-y-1 mt-2">
                <li><strong>Subjekt:</strong> renders s.r.o.</li>
                <li><strong>Sídlo:</strong> Lúky 1136/70, 952 01 Vráble</li>
                <li><strong>IČO:</strong> 54011302</li>
                <li><strong>Registrácia:</strong> Obchodný register Okresného súdu Nitra, oddiel Sro, vložka č. 55158/N</li>
                <li><strong>E-mail:</strong> info.renders@proton.me</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-gray-800">1.2. Právny rámec</h3>
              <p>
                Pri spracúvaní osobných údajov sa riadime primárne všeobecným nariadením EÚ o ochrane osobných údajov (GDPR), ktoré upravuje aj Vaše práva ako dotknutej osoby a tými ustanoveniami Zákona o ochrane osobných údajov, ktoré sa na nás vzťahujú (najmä § 7-8).
              </p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.3. Kedy o Vás spracúvame osobné údaje a v akom sme postavení</h3>
              <p>
                RENDERS s.r.o. poskytuje služby v oblasti prípravy a organizačno-technického zabezpečenia vzdelávacích, kultúrnych, spoločenských alebo športových podujatí, kongresov, sympózií, školení, seminárov a výstav. Ide o rôzne odborné podujatia kamenné alebo online v rámci sústavného vzdelávania zdravotníckych pracovníkov, ale aj iné podujatia kamenné alebo online, ktoré nesúvisia so sústavným vzdelávaním a e-learningové vzdelávanie.
              </p>
              <p className="mt-2 font-medium">Postavenie spoločnosti RENDERS s.r.o.:</p>
              <ul className="list-disc ml-6 mt-1">
                <li>V pozícii prevádzkovateľa je spoločnosť RENDERS s.r.o. v prípadoch, keď organizuje podujatia ako vlastné</li>
                <li>V pozícii sprostredkovateľa je spoločnosť RENDERS s.r.o. v prípadoch, keď organizuje podujatia pre klientov (objednávateľov), ktorí si podujatie objednali</li>
              </ul>
              <p className="mt-2 italic">Ďalej v texte budeme spoločnosť RENDERS s.r.o. označovať tiež ako „agentúra".</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.4. O akých osobách spracúvame osobné údaje?</h3>
              <p>
                Vaše osobné údaje spracúvame v prípade, ak ste účastníkom odborného alebo iného (napr. teambuilding, cycle meeting) podujatia alebo e-learningového vzdelávania (ďalej aj „dotknutá osoba").
              </p>
            </div>

            <div>
              <h3 className="font-bold text-gray-800">1.5. Aké údaje o Vás spracúvame a od koho ich získavame?</h3>
              <p>Pri prihlasovaní na odborné podujatie od Vás požadujeme údaje v rozsahu:</p>
              <ul className="list-disc ml-6 mt-2">
                <li>meno, priezvisko</li>
                <li>dátum narodenia</li>
                <li>adresa trvalého bydliska</li>
                <li>e-mail</li>
                <li>telefón</li>
                <li>heslo</li>
                <li>informáciu o profesnom postavení</li>
                <li>Vaše povolanie (zdravotnícky pracovník alebo iné)</li>
                <li>názov a adresa zamestnávateľa</li>
                <li>ak ste označili možnosť zdravotnícky pracovník, tak aj registračné číslo komory</li>
              </ul>
              <p className="mt-2">
                Vymenované osobné údaje nám o Vás môže poskytnúť aj tretia strana, ktorou je napr. klient alebo Váš zamestnávateľ, a to v prípade, že Vás prihlasuje na dotknuté podujatie.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">II. Účel, rozsah, právny základ a doba spracovania osobných údajov v rámci kamenných podujatí</h2>
          <h3 className="font-bold text-gray-800 mb-3">2.1. Rozsah osobných údajov, ktoré sa budú na základe zmluvy spracúvať</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-200 p-2 text-left font-bold">Účel spracovania</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Rozsah osobných údajov</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Právny základ</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Doba spracovania</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Zriadenie užívateľského konta</td>
                  <td className="border border-gray-200 p-2">Meno a priezvisko (povinné), ID člena komory (povinné), dátum narodenia (povinné), pracovná pozícia (povinné), kraj (povinné), e-mail (povinné)</td>
                  <td className="border border-gray-200 p-2">Zmluvná povinnosť</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Zabezpečenie marketingu zahŕňajúceho zasielanie newsletterov, informácií o podujatiach, e-learningoch a o produktoch a novinkách</td>
                  <td className="border border-gray-200 p-2">E-mail (povinné)</td>
                  <td className="border border-gray-200 p-2">Súhlas dotknutej osoby/oprávnený záujem</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Marketingová databáza agentúry</td>
                  <td className="border border-gray-200 p-2">E-mail (nepovinné)</td>
                  <td className="border border-gray-200 p-2">Súhlas dotknutej osoby</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Účtovné doklady</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">20 rokov od vystavenia</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Evidencia a vybavenie reklamácií</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">10 rokov od uskutočneného podujatia</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Vedenie evidencie prijatej a odoslanej pošty</td>
                  <td className="border border-gray-200 p-2">E-mailová adresa, obsah e-mailovej správy, obsah listinnej správy v rozsahu, v akom ich uvedie dotknutá osoba</td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Uplatňovanie práv dotknutej osoby</td>
                  <td className="border border-gray-200 p-2">Osobné údaje v rozsahu, v akom ich uvedie dotknutá osoba</td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Preukazovanie, uplatňovanie, obhajovanie alebo brániť právnych nárokov v prípade súdnych sporov</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Oprávnený záujem</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs italic text-gray-500">Poznámka: Jednotlivé účely vymedzené v tejto tabuľke sa uplatňujú, len ak sú splnené podmienky uvedené kurzívou podľa bodu 1.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">III. Účel, rozsah, právny základ a doba spracovania osobných údajov v rámci online podujatí</h2>
          <h3 className="font-bold text-gray-800 mb-2">3.1. Účely spracovania pri online podujatiach</h3>
          <p>Pri organizovaní online podujatí spoločnosť renders s.r.o. spracúva osobné údaje dotknutých osôb na účely:</p>
          <ul className="list-disc ml-6 mt-2">
            <li>zriadenie užívateľského konta (tento účel sa uplatňuje len v prípade, ak sa dotknutá osoba prihlasuje na podujatie prostredníctvom užívateľského konta)</li>
            <li>marketingová databáza agentúry</li>
            <li>účtovné doklady</li>
            <li>evidencia a vybavenie reklamácií</li>
            <li>vedenie evidencie prijatej a odoslanej pošty</li>
            <li>uplatňovanie práv dotknutej osoby</li>
            <li>preukazovanie, uplatňovanie, obhajovanie alebo bránenie právnych nárokov v prípade súdnych sporov</li>
          </ul>

          <h3 className="font-bold text-gray-800 mt-6 mb-3">3.2. Rozsah osobných údajov pri online podujatiach</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-200 p-2 text-left font-bold">Účel spracovania</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Rozsah osobných údajov</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Právny základ</th>
                  <th className="border border-gray-200 p-2 text-left font-bold">Doba spracovania</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Zriadenie užívateľského konta</td>
                  <td className="border border-gray-200 p-2">Meno a priezvisko (povinné), ID člena komory (povinné), dátum narodenia (povinné), pracovná pozícia (povinné), kraj (povinné), e-mail (povinné)</td>
                  <td className="border border-gray-200 p-2">Zmluvná povinnosť</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Zabezpečenie marketingu zahŕňajúceho zasielanie newsletterov, informácií o podujatiach, e-learningoch a o produktoch a novinkách</td>
                  <td className="border border-gray-200 p-2">E-mail (povinné)</td>
                  <td className="border border-gray-200 p-2">Súhlas dotknutej osoby/oprávnený záujem</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Marketing</td>
                  <td className="border border-gray-200 p-2">E-mail (nepovinné)</td>
                  <td className="border border-gray-200 p-2">Súhlas dotknutej osoby</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Účtovné doklady</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">20 rokov od vystavenia</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Evidencia a vybavenie reklamácií</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">10 rokov od uskutočneného podujatia</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Vedenie evidencie prijatej a odoslanej pošty</td>
                  <td className="border border-gray-200 p-2">E-mailová adresa, obsah e-mailovej správy, obsah listinnej správy v rozsahu, v akom ich uvedie dotknutá osoba</td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Uplatňovanie práv dotknutej osoby</td>
                  <td className="border border-gray-200 p-2">Osobné údaje v rozsahu, v akom ich uvedie dotknutá osoba</td>
                  <td className="border border-gray-200 p-2">Zákonné povinnosti</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
                <tr>
                  <td className="border border-gray-200 p-2 italic">Preukazovanie, uplatňovanie, obhajovanie alebo bránenie právnych nárokov v prípade súdnych sporov</td>
                  <td className="border border-gray-200 p-2"></td>
                  <td className="border border-gray-200 p-2">Oprávnený záujem</td>
                  <td className="border border-gray-200 p-2">Po dobu existencie užívateľského účtu, najdlhšie po dobu 10 rokov od poslednej aktivity na užívateľskom účte</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs italic text-gray-500">Poznámka: Jednotlivé účely vymedzené v tejto tabuľke sa uplatňujú, len ak sú splnené podmienky uvedené kurzívou podľa bodu 1.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">IV. Poskytovanie osobných údajov</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-800">4.1. Prenos do tretích krajín</h3>
              <p>Renders s.r.o. neposkytuje osobné údaje do tretích krajín mimo EÚ.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">4.2. Príjmatelia, ktorým sa sprístupňujú osobné údaje</h3>
              <p>Vaše osobné údaje sprístupňujeme len v nevyhnutnej miere a vždy pri zachovaní mlčanlivosti príjemcu údajov, sú to najmä:</p>
              <ul className="list-disc ml-6 mt-1">
                <li>Spoločnosť poskytujúca službu vedenia účtovníctva</li>
                <li>Daňový úrad</li>
                <li>Slovenská obchodná inšpekcia</li>
                <li>Inšpektori úradu na ochranu osobných údajov SR</li>
                <li>Súdy, orgány činné v trestnom konaní</li>
                <li>Iný oprávnený subjekt</li>
              </ul>
              <p className="mt-2">Osobné údaje sú sprístupňované aj ďalším orgánom verejnej správy a iným subjektom za účelom plnenia si zákonných alebo zmluvných povinností.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">4.3. Poskytovanie údajov partnerom a objednávateľom</h3>
              <p>
                Chceme Vás upozorniť, že v prípadoch, ak organizujeme odborné podujatie, vzdelávanie alebo poskytujeme inú službu objednanú objednávateľom odborného podujatia alebo organizujeme podujatie za podpory obchodných partnerov, tak osobné údaje účastníkov poskytujeme niektorým odborným partnerom alebo objednávateľom odborného podujatia, či inej služby v rozsahu: meno, priezvisko, emailová adresa, špecializácia.
              </p>
              <p className="mt-2">
                Osobné údaje poskytujeme v prípade, ak sme na to zmluvne zaviazaní a za účelom evidencie zúčastnených účastníkov, a ak si plníme naše zákonné povinnosti za účelom hlásenia Daňovému úradu a Národnému centru zdravotníckych informácií v širšom rozsahu.
              </p>
              <p className="mt-2">
                Ak máte záujem o bližšiu špecifikáciu osôb, alebo nástrojov tretích strán, ktorým poskytujeme vaše údaje, prosím, kontaktujte nás.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">V. Práva dotknutej osoby</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-gray-800">5.1. Právo požadovať prístup k osobným údajom podľa čl. 15 Nariadenia</h3>
              <p>Dotknutá osoba má právo požadovať od prevádzkovateľa potvrdenie o tom, či sa spracúvajú jej osobné údaje, a ak je tomu tak, dotknutá osoba má právo získať prístup k týmto údajom a kópiu spracúvaných osobných údajov. Potvrdenie bude poskytnuté v písomnej podobe, a to buď poštou alebo elektronicky.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.2. Právo na opravu osobných údajov podľa čl. 16 Nariadenia</h3>
              <p>Dotknutá osoba má právo na to, aby pracovník prevádzkovateľa bez zbytočného odkladu opravil nesprávne osobné údaje, ktoré sa ho týkajú, a aby doplnil neúplné osobné údaje.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.3. Právo na výmaz osobných údajov podľa čl. 17 Nariadenia</h3>
              <p>Dotknutá osoba má právo požadovať od prevádzkovateľa výmaz osobných údajov, ktoré sa ho týkajú, napríklad v situácii, keď:</p>
              <ul className="list-disc ml-6 mt-1">
                <li>osobné údaje nie sú potrebné na účely, na ktoré sa získali alebo spracúvali</li>
                <li>odvolá súhlas so spracúvaním osobných údajov</li>
                <li>namieta spracúvanie osobných údajov podľa čl. 21. ods. 1 Nariadenia</li>
                <li>sú osobné údaje spracúvané nezákonne</li>
              </ul>
              <p className="mt-2">Prevádzkovateľ tieto osobné údaje bez zbytočného odkladu vymaže. Prevádzkovateľ tieto osobné údaje nevymaže v prípade, ak trvá povinnosť osobné údaje ďalej spracúvať, napr. z dôvodu zákonnej povinnosti, verejného záujmu v oblasti zdravia alebo na účely archivácie vo verejnom záujme, na účely vedeckého alebo historického výskumu alebo na štatistické účely, ak by sa uplatnením práva na vymazanie závažným spôsobom sťažilo dosiahnutie cieľov takéhoto spracovania (bližšie čl. 17 Nariadenia).</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.4. Právo na obmedzenie spracovania podľa čl. 18 Nariadenia</h3>
              <p>Ak dotknutá osoba namieta správnosť osobných údajov počas obdobia umožňujúceho Prevádzkovateľovi overiť správnosť osobných údajov, spracúvanie je protizákonné a dotknutá osoba namieta proti vymazaniu osobných údajov a žiada namiesto toho obmedzenie ich použitia, Prevádzkovateľ už nepotrebuje osobné údaje na účely spracovania, ale potrebuje ich dotknutá osoba na preukázanie, uplatňovanie alebo obhajovanie právnych nárokov, alebo ak dotknutá osoba namieta spracúvanie osobných údajov podľa čl. 21 ods. 1, a to až do overenia, či oprávnené dôvody na strane Prevádzkovateľa prevážia nad oprávnenými dôvodmi dotknutej osoby, má právo požadovať obmedzenie spracovania osobných údajov.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.5. Právo na prenosnosť údajov podľa čl. 20 Nariadenia</h3>
              <p>Dotknutá osoba má právo získať osobné údaje, ktoré poskytla Prevádzkovateľovi, a to v štruktúrovanom, bežne používanom a strojovo čitateľnom formáte a má právo preniesť tieto údaje ďalšiemu prevádzkovateľovi, ak sa spracúvanie zakladá na súhlase dotknutej osoby so spracúvaním osobných údajov alebo spracúvanie je nevyhnutné na plnenie zmluvy, ktorej zmluvnou stranou je dotknutá osoba. Uplatnením tohto práva nie je dotknuté právo na výmaz osobných údajov.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.6. Právo namietať spracúvanie osobných údajov podľa čl. 21 Nariadenia</h3>
              <p>Ak je spracúvanie osobných údajov založené na legitímnom oprávnenom záujme Prevádzkovateľa alebo ak osobné údaje Prevádzkovateľ spracúva na účel priameho marketingu, má dotknutá osoba právo namietať spracúvanie osobných údajov, ktoré sa ho týkajú. Ak Prevádzkovateľ nepreukáže legitímny oprávnený záujem, alebo ak dotknutá osoba podá námietku voči spracúvaniu osobných údajov na účel priameho marketingu, Prevádzkovateľ nebude tieto osobné údaje ďalej spracúvať.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.7. Právo na neúčinnosť automatizovaného individuálneho rozhodovania vrátane profilovania podľa čl. 22 Nariadenia</h3>
              <p>Pri spracúvaní Vašich osobných údajov z našej strany nedochádza k automatizovanému rozhodovaniu ani profilovaniu.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">5.8. Právo podať návrh na začatie konania o ochrane osobných údajov podľa § 100 zákona a čl. 77 a 79 nariadenia</h3>
              <p>Ak sa dotknutá osoba domnieva, že osobné údaje, ktoré sa jej týkajú, sú spracúvané v rozpore so zákonom alebo Nariadením, má právo podať Úradu na ochranu osobných údajov SR návrh na začatie konania o ochrane osobných údajov.</p>
              <p className="mt-1"><strong>Kontaktné údaje:</strong> Úrad na ochranu osobných údajov, Hraničná 12, 820 07 Bratislava 27, Slovenská republika.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VI. Zmeny podmienok ochrany súkromia</h2>
          <p>Ochrana osobných údajov pre nás nie je jednorazovou záležitosťou. Informácie, ktoré sme Vám povinní vzhľadom na naše spracúvanie osobných údajov poskytnúť, sa môžu meniť alebo prestať byť aktuálne. Z tohto dôvodu si vyhradzujeme možnosť kedykoľvek tieto podmienky upraviť a zmeniť v akomkoľvek rozsahu. V prípade, že zmeníme tieto podmienky podstatným spôsobom, túto zmenu Vám dáme do pozornosti, napr. všeobecným oznámením na odbornom podujatí.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VII. Zabezpečenie stránky a používanie cookies</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-800">7.1. Šifrované pripojenie TLS</h3>
              <p>Naša stránka používa pri akomkoľvek pripojení používateľa a prenose akýchkoľvek údajov šifrované pripojenie TLS, ktoré znemožňuje prístup tretích osôb k prenášaným údajom počas ich prenosu na internete a pozmeňovanie takýchto údajov tretími osobami. Prihlasovacie údaje používateľov sú chránené šifrovaním databázy v rozsahu hesiel.</p>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">7.2. Používanie cookies</h3>
              <p>Naša stránka používa technológiu cookies. Cookies sú malé textové súbory, ktoré do Vášho počítača alebo iných zariadení s prístupom na internet umiestňujú naše internetové stránky. Súbory cookies nám poskytujú informácie o tom, ako často navštevujete našu stránku, čo si na našej stránke prezriete a tým nám dávajú priestor pracovať na jej neustálom skvalitňovaní. Súbory cookies nepredstavujú nebezpečenstvo.</p>
              <p className="mt-2">Súbory cookies sami o sebe neobsahujú žiadne osobné údaje, avšak pokiaľ nám osobné údaje poskytnete, tieto môžu byť prepojené na údaje uložené v rámci cookies. Prostredníctvom cookies nezhromažďujeme Vaše osobné údaje a informácie, ani ich neposkytujeme sprostredkovateľom osobných údajov resp. tretím stranám – ukladá sa iba jedinečný identifikátor, ktorý umožní opätovné načítanie profilu a predvoľby dotknutej osoby pri ďalšej návšteve.</p>
              <p className="mt-2">Prijímanie súborov cookies je možné odmietnuť správou nastavenia Vášho internetového prehliadača.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">VIII. Uplatňovanie práv</h2>
          <p>Vaše vyššie uvedené práva môžete uplatňovať na e-mailovej adrese <a href="mailto:info.renders@proton.me" className="text-brand-600 font-bold">info.renders@proton.me</a> alebo poštou na adrese Prevádzkovateľa uvedenej v úvode tohto dokumentu.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">IX. Účinnosť</h2>
          <p>Tieto pravidlá spracovania osobných údajov nadobúdajú účinnosť <strong>1.4.2026</strong>.</p>
        </section>
      </div>
    </div>
  );
}
