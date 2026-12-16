# Creepy Games · Noční škola

26 českých her pro mobil, tablet a počítač. Každá se dá ovládat jedním prstem nebo myší. Hry fungují bez účtu, zvuku, externích fontů a měřicích skriptů. Rekordy a dokončení se ukládají do místního úložiště prohlížeče, pokud je dostupné.

**Začni hrou Pondělí má zuby.** Pokud tě baví utíkat před vlastním průšvihem, zapni filtr „Jako Pondělí“. Hned vedle najdeš Úterý, ve kterém se první kopie objeví už během sbírání duší. Filtr „Nové“ ukáže všech 20 přírůstků verze 2.0.0. Každý má šest kol a neúspěšné kolo můžeš rovnou opakovat.

## Původní šestice

| Hra | Ovládání | Cíl |
| --- | --- | --- |
| Pondělí má zuby | Táhni, aktivuj ducha tlačítkem. Na klávesnici WASD, šipky a mezerník. | Přežij devět přestávek proti záznamům vlastních tras. |
| Devátá navíc | Prohlédni si fotku a po cvaknutí klepni. | Poznej, komu se změnil počet očí. |
| Skříňky nespí | Klepnutím přepni kříž sousedních víček. | Zavři celou šatnu v omezeném počtu tahů. |
| Rádio 0 FM | Posouvej dvě stupnice. | Udrž shodu vln i při ujíždějícím signálu. |
| Vrátnice 666 | Táhni doleva nebo doprava, případně klepni na verdikt. | Odhal falešné průkazy podle očí a zubů. |
| Duše v akci | Nakresli smyčku. | Uvězni světlé duše bez červených parazitů. |

## Druhá noční směna

| Hra | Jak ji přežít |
| --- | --- |
| Úterý tě kopíruje | Sbírej duše a měň směr dřív, než tě po vlastní stopě dohoní kopie. |
| Dvojče ze záchodu | Veď současně obě zrcadlově propojená těla mezi zuby. |
| Sešit tě škrtne | Nekřiž čáru z inkoustu, kterou za sebou necháváš. |
| Vysavač duchů | Doprav duchy do středu přes dráhu hlídače. Náklad tě zpomaluje. |
| Mozkový popcorn | Vyběhni z každého kruhu, i z toho posledního. |
| Dozor za víčky | Když se oko chystá otevřít, zvedni prst. |
| Orbitální rovnátka | Lov bakterie obíhajícím zubem a chraň si hlavu. |
| Tělocvik pro duchy | Vyplaš duchy zespodu směrem do sprch. |
| Vír v umyvadle | Přeskakuj mezi proudy na stranu s bílou duší. |
| Kytice v žaludku | Držením stoupej, puštěním klesej. Proleť krkem masožravky. |
| Aktovka bez dna | Posouvej hladovou tašku pod padající svačiny. Vyhýbej se učebnicím. |
| Mléčný déšť | Odhadni, kam se posune pusa, než zub dopadne. |
| Pusu na zip | Pochytej pohyblivá čísla od nejmenšího. |
| Dýchá za tebe | Nádechem a výdechem sleduj zelené pásmo. |
| Nitě paní třídní | Přejeď přes bílé nitě a vynech červené. |
| Obnažený nerv | Prstem sleduj nerv od oka k mozku. |
| Nakažlivé zívání | Najdi zdroj, ze kterého vedou šipky postupně ke všem žákům. |
| Rozhlas pozpátku | Zopakuj světelnou a zvukovou sekvenci v obráceném pořadí. |
| Přesaď si kostru | Posouváním řad a sloupců slož zasedací pořádek. |
| Poslední žvýkačka | Nafoukni bublinu kolem duchů a pusť ji dřív, než se dotkne zubů. |

## Celá obrazovka

Ve všech 26 hrách klepni vpravo nahoře na ikonu čtyř rohů. Stejným tlačítkem nebo klávesou Escape se vrátíš zpět. Na šířku se ovládání přesune vedle hry. Při otočení zařízení v tomto režimu se rozehrané kolo pozastaví. V Pondělí se s herní plochou otočí i trasy kopií.

Pokud prohlížeč nepovolí skrýt lišty, hra vyplní dostupnou část okna. Pro hraní bez lišt můžeš také otevřít hernu z plochy jako nainstalovanou aplikaci.

## Jak hrát offline

Na počítači rozbal celou složku a otevři index.html. Všechny soubory musí zůstat pohromadě. V režimu file:// se nepoužívá service worker.

Na mobilu otevři hernu přes HTTPS. Počkej na hlášku „OFFLINE PŘIPRAVENO“. Potom si ji můžeš přidat na plochu. V iOS otevři i přidanou aplikaci poprvé online a počkej na stejnou hlášku. Po přepnutí do režimu letadlo otevři hernu znovu a vyber kteroukoliv hru. Po smazání dat webu nebo vyčištění úložiště systémem je potřeba nová online návštěva.

## Vývoj a kontrola

Žádný build ani závislosti frontendu. Pro lokální zkoušku service workeru spusť v adresáři projektu následující příkazy a otevři http://localhost:8080/ na stejném zařízení.

~~~sh
node test.mjs
python3 -m http.server 8080 --bind 127.0.0.1
~~~

Test vyžaduje Node.js 20 nebo novější. Používá simulované Canvas, DOM a Cache API. Z vykreslených tvarů odvozuje pohyby prstu a simuluje výhry v šesti kolech každé nové hry, včetně opakovaných pokusů. Ověřuje také původních pět šestikolových her, první přechod v Pondělí a uložení i načtení statických souborů. Před vydáním vyzkoušej dotykové ovládání, otočení telefonu, návrat z pozadí a opětovné otevření herny v režimu letadlo v Safari i Chromu.

Při změně her zvyš identifikátor release v sw.js. Nové zdroje přidej do assets a Dockerfile. Nový worker se aktivuje po zavření starých karet. U velmi vytíženého webu se vyplatí při aktualizaci směrovat požadavky na jednu verzi najednou, aby se nesmíchaly soubory z různých replik.

## Předání pro Kubernetes

Dockerfile balí pouze statické soubory. Nginx běží jako UID 101 na portu 8080 s dočasným zápisem do /tmp. Kubernetes manifest obsahuje Deployment se dvěma replikami a interní Service na portu 80. Nespoléhá na data v podu. Není tu automatické nasazení ani přístupové údaje.

Správce sestaví image a nahraje jej do své registry. Příklad používá stejnou cílovou adresu jako kubernetes.yaml. Uprav ji, pokud zvolíš jinou registry. Pro vydání použij jednoznačný tag nebo digest. U soukromé registry zajisti oprávnění ke stažení v cílovém namespace.

~~~sh
IMAGE=ghcr.io/michalmedvecky/creepygames:2.1.0
docker build -t "$IMAGE" .
docker run --rm --read-only --tmpfs /tmp:rw,mode=1777 -p 127.0.0.1:8080:8080 "$IMAGE"
~~~

Lokálně ověř /healthz, /index.html a /sw.js, ukonči kontejner a publikuj image v rámci svého release procesu. Na Macu s ARM při sestavení pro jinou architekturu zvol odpovídající cílovou platformu. Manifest neurčuje namespace. Správce zvolí kontext a namespace, zkontroluje manifest a použije kubernetes.yaml. Pro veřejný přístup je potřeba HTTPS na samostatném hostu s kořenem /. Soubor ingress.example.yaml je volitelný vzor. Před použitím nastav skutečný host na obou místech, ingressClassName a existující TLS Secret. Nepoužívej celou složku jako vstup pro hromadné nasazení.

Po nasazení ověř připravenost obou replik, směrování Service a načtení aplikace přes HTTPS. Při návratu ke staršímu vydání obnov odpovídající image včetně původního workeru a zavři otevřené karty.
