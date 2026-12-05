const ui = {
  home: 'Startseite',
  services: 'Leistungen',
  guides: 'Leitfäden',
  store: 'Shop',
  work: 'Projekte',
  journal: 'Journal',
  about: 'Über mich',
  contact: 'Kontakt',
  market: 'Region',
  language: 'Sprache',
  skip: 'Zum Inhalt springen',
  marketSelect: 'Sprache und Region auswählen',
  menu: 'Menü',
  light: 'Helles Design',
  dark: 'Dunkles Design',
  view: 'Details ansehen',
  related: 'Das könnte Sie auch interessieren',
  next: 'Nächster Schritt',
  less: 'Weniger anzeigen',
  all: 'Alle',
  service: 'Leistung',
  guide: 'Leitfaden',
  readGuide: 'Leitfaden lesen',
  project: 'Projekt besprechen',
  close: 'Schließen',
  privacy: 'Datenschutz',
  available: 'Für Projektanfragen verfügbar',
  byQuote: 'Preis auf Anfrage',
  back: 'Zurück',
};

const home = {
  title: 'Digitale Produkte und KI-Systeme entwickeln',
  lead: 'Yasin Sarveghad entwickelt individuelle Websites, Webanwendungen und KI-Systeme. Für Teams, die ihre Arbeit vereinfachen oder ihren Kunden eine bessere digitale Erfahrung bieten möchten.',
  heading: 'Was soll für Sie einfacher werden?',
  detail: 'Vom ersten Entwurf bis zur Umsetzung können wir gemeinsam an einer Website, einem digitalen Produkt oder einem konkreten Arbeitsablauf arbeiten. Ein Beispiel aus Ihrem Alltag reicht für das erste Gespräch.',
  cta: 'Projekt besprechen',
};

const about = {
  title: 'Yasin Sarveghad',
  lead: 'Entwickler für digitale Produkte, individuelle Webanwendungen und KI-Systeme.',
  paragraphs: [
    'Am Anfang steht eine Frage aus Ihrem Alltag: Was sollen Ihre Kunden leichter finden, oder welche Arbeit kostet Ihr Team heute mehr Zeit als nötig? Ein konkretes Beispiel hilft, die passende Lösung einzugrenzen.',
    'Design und Entwicklung gehören für mich zusammen. Bei einer Website beginnt das mit dem Weg vom ersten Besuch bis zur Anfrage. Bei Software geht es darum, Daten, Zuständigkeiten und Ausnahmen so abzubilden, dass der Ablauf für alle Beteiligten nachvollziehbar bleibt.',
    'KI kann häufige Fragen beantworten, Eingänge sortieren oder Entwürfe vorbereiten. Welche Entscheidungen Ihre Mitarbeitenden überprüfen und welche Quellen das System nutzen darf, gehört von Anfang an zum Konzept.',
  ],
};

const request = {
  title: 'Erzählen Sie mir von Ihrem Projekt',
  lead: 'Beschreiben Sie kurz, was heute aufwendig ist und was sich für Ihre Kunden oder Ihr Team verbessern soll.',
  name: 'Name',
  email: 'E-Mail-Adresse',
  details: 'Was soll sich verbessern?',
  service: 'Leistung',
  optional: 'Optional',
  prepare: 'E-Mail-Entwurf erstellen',
  status: 'Ihr Entwurf ist bereit. Prüfen Sie ihn in Ihrem E-Mail-Programm und senden Sie ihn dort ab.',
  copy: 'Entwurf kopieren',
  copied: 'Entwurf kopiert',
};

const store = {
  title: 'Vorlagen für Ihren nächsten Webauftritt',
  lead: 'Entdecken Sie Layouts für Onlineshops, Dienstleistungsunternehmen und Softwareprodukte. Die Vorschau zeigt den Aufbau und die vorgesehenen Seitentypen.',
  groups: ['E-Commerce', 'Dienstleistungen', 'SaaS'],
  itemLabel: 'Vorlage',
  showcase: 'Vorlage ansehen',
};

const journal = {
  title: 'Notizen zu Design, Entwicklung und KI',
  lead: 'Praxisnahe Gedanken zu digitalen Produkten, Automatisierung und den Entscheidungen, die ein Projekt voranbringen.',
  entries: [
    [
      'Beginnen Sie mit dem heutigen Ablauf',
      'Ein nützliches KI-System setzt eine klar umrissene Aufgabe voraus. Entscheiden Sie, was besser werden soll und an welcher Stelle Menschen urteilen.',
      [
        'Wählen Sie eine wiederkehrende Aufgabe und verfolgen Sie einen aktuellen Fall von Anfang bis Ende. Halten Sie fest, welche Informationen gesammelt werden, wo Entscheidungen fallen und in welchem System das Ergebnis landet. Schauen Sie genauer hin, wenn Ausnahmen länger dauern als die Routinefälle.',
        'Unterscheiden Sie zwischen Entscheidungen, die sich einfach korrigieren lassen, und Entscheidungen mit bleibenden Folgen. Ein Textentwurf ist meist schnell überarbeitet. Eine Entscheidung, die Kunden betrifft, kann eine ausdrückliche Freigabe erfordern. Stellen Sie der zuständigen Person auch die Quellen bereit.',
        'Vergleichen Sie beim Pilotversuch Bearbeitungszeit und Korrekturaufwand mit dem bisherigen Ablauf. Zählen Sie auch die Zeit für Kontrolle und Nacharbeit. Daraus lässt sich ableiten, welche Fälle sich als Nächstes automatisieren lassen.',
      ],
    ],
    [
      'Schnittstellen mit klaren Übergaben',
      'Definierte Eingaben, Übergaben und Ausnahmen machen aus einzelnen Werkzeugen einen verlässlichen Arbeitsablauf.',
      [
        'Legen Sie fest, welches Ereignis den Ablauf auslöst und welches System das Ergebnis führt. Notieren Sie pro Übergabe, welche Felder der nächste Schritt benötigt und wer fehlende oder widersprüchliche Angaben klärt.',
        'Vergeben Sie pro Vorgang eine stabile ID. Prüfen Sie vor dem Anlegen eines Eintrags, ob derselbe Vorgang bereits abgeschlossen wurde. Halten Sie bei Fehlern genug Kontext fest, damit jemand die Ursache beheben und den betroffenen Schritt gezielt wiederholen kann.',
        'Erproben Sie eine unvollständige Eingabe, ein doppelt zugestelltes Ereignis und einen vorübergehenden Ausfall. Die zuständige Person sollte erkennen können, was passiert ist, welche Daten bereits gespeichert wurden und wo der Ablauf wieder aufgenommen werden kann.',
      ],
    ],
    [
      'Den nächsten Schritt verständlich machen',
      'Eine gute Website beantwortet die erste Frage Ihrer Besucher und zeigt, wie sie ihr Anliegen weiterverfolgen können.',
      [
        'Entscheiden Sie, was Besucher nach dem ersten sichtbaren Bildschirmabschnitt verstanden haben sollen. Nennen Sie Ihr Angebot in der Überschrift und erklären Sie im Einführungstext, für wen es gedacht ist. Wählen Sie ein Bild, das den Kontext verdeutlicht oder Ihr Angebot belegt.',
        'Benennen Sie die nächste Aktion nach dem, was die Person erwartet. Öffnet sich ein Formular für eine Projektanfrage, nennen Sie die Aktion entsprechend. Platzieren Sie sie dort, wo die nötigen Informationen für die Entscheidung bereits sichtbar sind.',
        'Bestätigen Sie nach dem Absenden, was mit den Angaben passiert ist. Erhalten Sie bei Fehlern bereits eingegebene Daten und bieten Sie einen verständlichen Weg zur Korrektur. Testen Sie diesen Ablauf auch mit der Tastatur und auf einem kleinen Bildschirm.',
      ],
    ],
  ],
};

const work = {
  title: 'Ausgewählte Projekte und Konzepte',
  lead: 'Einblicke in Webdesign, KI-Systeme und Automatisierung. Jedes Beispiel beginnt mit einer konkreten Frage aus dem Arbeitsalltag.',
  entries: {
    'ys-ai-syndicate': [
      'KI-Arbeitsbereich für den Betrieb',
      'Ein Konzept, das KI, vernetzte Werkzeuge und Zuständigkeiten in einer Arbeitsumgebung zusammenführt.',
      [
        'Die Oberfläche bündelt Informationen, die in mehreren Systemen verteilt sind. So lässt sich nachvollziehen, wo ein Vorgang steht und welche Entscheidung noch aussteht.',
        'Das Konzept zeigt auch, wie KI-Ergebnisse zusammen mit ihren Quellen angezeigt und an eine Person zur Prüfung übergeben werden können.',
      ],
    ],
    'workflow-automation': [
      'Workflow-Automatisierung',
      'Ein Entwurf dafür, wie wiederkehrende Aufgaben zwischen Werkzeugen und zuständigen Personen weitergegeben werden.',
      [
        'Am Beispiel eines neuen Eingangs wird sichtbar, welche Daten vor der Weiterleitung benötigt werden und welches System den Status festhält.',
        'Wiederholte Ereignisse und unvollständige Eingaben sind Teil des Konzepts. Die zuständige Person kann erkennen, welcher Schritt bereits erledigt ist und welcher erneut ausgeführt werden muss.',
      ],
    ],
    'ai-systems-and-assistants': [
      'KI-Systeme und Assistenz',
      'Ein Konzept für einen Assistenten, dessen Aufgaben, Quellen und Übergaben an Mitarbeitende klar definiert sind.',
      [
        'Der Assistent wird aus Sicht der konkreten Aufgabe entworfen. Ein Beispiel zeigt, welche Angaben für die Antwort fehlen können und wie eine Rückfrage gestellt wird.',
        'Anhand von Quellen und Zuständigkeiten bleiben Antworten nachvollziehbar. Für Fälle, die menschliches Urteil brauchen, gibt es einen klaren Übergabepunkt.',
      ],
    ],
    'websites-and-interfaces': [
      'Websites und Benutzeroberflächen',
      'Ein Beispiel für den Weg vom ersten Eindruck bis zur nächsten hilfreichen Aktion.',
      [
        'Der Aufbau gibt der Zielgruppe zuerst Orientierung. Aussagen über das Angebot stehen nah an den Informationen, die vor einer Anfrage benötigt werden.',
        'Die Interaktion ist für verschiedene Bildschirmgrößen gedacht. Der nächste Schritt bleibt auch dann erkennbar, wenn die Inhalte auf einem Mobilgerät anders angeordnet sind.',
      ],
    ],
    'business-systems-strategy': [
      'Strategie für betriebliche Systeme',
      'Ein Konzept, das bei den Entscheidungen im Arbeitsalltag ansetzt.',
      [
        'Eine Übersicht hilft, den heutigen Ablauf mit konkreten Beispielen zu beschreiben und die wichtigsten Engpässe zu erkennen.',
        'Aus diesen Beobachtungen entsteht eine priorisierte erste Version. Sie lässt sich an realen Fällen prüfen, bevor zusätzliche Werkzeuge oder Funktionen eingeplant werden.',
      ],
    ],
    'apis-and-integrations': [
      'APIs und Integrationen',
      'Ein Entwurf für nachvollziehbare Datenflüsse zwischen bestehenden Systemen.',
      [
        'Der Entwurf legt pro Übergabe offen, welche Felder weitergegeben werden und welches System den maßgeblichen Datenstand führt.',
        'Auch Verzögerungen, doppelte Ereignisse und fehlende Werte sind im Ablauf berücksichtigt. Dadurch kann ein Team gezielt reagieren, wenn eine Übergabe fehlschlägt.',
      ],
    ],
  },
};

const services = {
  websites: {
    name: 'Individuelle Websites',
    summary: 'Geben Sie Ihren Besuchern einen klaren Weg von der ersten Orientierung bis zur Anfrage oder zum Kauf. Die Website kann mit Ihrem Angebot weiterwachsen.',
    outcomes: ['Responsives Design und Entwicklung', 'Bearbeitbare Inhalte nach Bedarf', 'Technische Grundlagen für Auffindbarkeit und Erweiterungen'],
    guide: {
      title: 'Eine moderne Unternehmenswebsite planen',
      description: 'So planen Sie Nutzerführung, Inhalte, Technik und Erweiterungen für einen Webauftritt, der Ihre Geschäftszielgruppe erreicht.',
      sections: [
        ['Ein klares Ziel für jede Seite', [
          'Wählen Sie zuerst eine Handlung, die Besucher erfolgreich abschließen sollen. Bei einem Dienstleister ist das oft eine qualifizierte Anfrage. Fragen Sie, welche Informationen jemand braucht, bevor er seine Kontaktdaten hinterlässt.',
          'Ordnen Sie für dieses Ziel Überschrift, Leistungsbeispiele, häufige Fragen und Kontaktmöglichkeit. Eine Produktseite kann beispielsweise erst Einsatzbereich und Kompatibilität erklären und danach zur passenden Auswahl führen.',
        ]],
        ['Mobil beginnen und Inhalte vorbereiten', [
          'Prüfen Sie die wichtigsten Seiten auf engem Bildschirm: Kann jemand die Details lesen, das Menü mit dem Daumen bedienen und eine Anfrage abschicken? Komplexe Übersichten können eine kompaktere mobile Darstellung brauchen.',
          'Sammeln Sie Inhalte mit einer klaren Zuständigkeit. Legen Sie fest, wer Texte, Öffnungszeiten oder Fallstudien nach dem Start aktualisiert und welche Bereiche direkt bearbeitet werden sollen.',
        ]],
        ['Technik, Auffindbarkeit und Erweiterungen', [
          'Geben Sie wichtigen Seiten eigene URLs, aussagekräftige Titel und eine verständliche Struktur. Beschreiben Sie informative Bilder sinnvoll und prüfen Sie, dass Navigation und zentrale Inhalte ohne Interaktion auffindbar sind.',
          'Klären Sie früh, welche Funktionen zum Start gehören. Weitere Sprachen, ein Kundenbereich oder die Anbindung an ein CRM lassen sich später leichter ergänzen, wenn Daten, Zugriffe und Schnittstellen von Beginn an sauber organisiert sind.',
        ]],
        ['Vor dem Start einen echten Weg testen', [
          'Bitten Sie eine Person außerhalb des Projekts, eine typische Aufgabe zu erledigen, etwa eine Dienstleistung zu finden und eine Anfrage vorzubereiten. Beobachten Sie, wo sie zögert, und beheben Sie zuerst die Hürden, die den Abschluss verhindern.',
          'Prüfen Sie Formularfehler, Bestätigungen, alte Weiterleitungen und die Ladezeit auf einer langsameren Verbindung. Legen Sie danach fest, wie Sie qualifizierte Anfragen und abgebrochene Schritte messen.',
        ]],
      ],
      faq: [
        ['Wann lohnt sich ein eigener Webauftritt?', 'Wenn Ihr Angebot eine individuelle Nutzerführung, bearbeitbare Inhalte oder Schnittstellen benötigt. Umfang und technische Umsetzung richten sich nach den tatsächlichen Anforderungen.'],
        ['Was sollte ich vor dem ersten Gespräch vorbereiten?', 'Ein Ziel für die Website, zwei typische Kundenfragen und ein Beispiel dafür, welche Aktion Besucher am Ende abschließen sollen.'],
      ],
    },
  },
  'interface-design': {
    name: 'UI/UX-Design',
    summary: 'Erproben Sie Ihren Webauftritt, Ihr digitales Produkt oder eine Kampagnenseite als klickbaren Prototyp, bevor die technische Umsetzung beginnt.',
    outcomes: ['Klickbarer Prototyp', 'Individuelles UI-Kit', 'Dokumentierte Zustände und Übergabe für die Entwicklung'],
    guide: {
      title: 'UI/UX-Design vor der Entwicklung testen',
      description: 'Welche Nutzeraufgaben, Zustände und Details Sie in einem Prototyp für Web und App prüfen sollten.',
      sections: [
        ['Eine Aufgabe aus Sicht des Nutzers', [
          'Formulieren Sie einen realistischen Auftrag mit erkennbarem Abschluss. Bei einer Buchung könnte jemand morgen einen ruhigen Arbeitsplatz reservieren und anschließend herausfinden wollen, wie er die Reservierung ändern kann.',
          'Bitten Sie die Testperson, laut zu beschreiben, was sie erwartet. Lassen Sie sie selbst entscheiden, welche Option sie wählt. Zögern und Rücksprünge zeigen oft genauer als eine Bewertung, welche Information fehlt.',
        ]],
        ['Informationen am Entscheidungspunkt', [
          'Zeigen Sie Preis, Verfügbarkeit und Bedingungen dort, wo eine Auswahl getroffen wird. Verwenden Sie Begriffe aus Kundengesprächen und geben Sie Alternativen verständliche Namen.',
          'Verwenden Sie im Prototyp realistische Werte und Textlängen. So fällt auf, wenn ein ungewöhnlich langer Name das Layout sprengt oder ein Zeitslot auf einem kleinen Display schwer zu vergleichen ist.',
        ]],
        ['Wichtige Ausnahmefälle abdecken', [
          'Entwerfen Sie für den häufigsten Fehler einen sinnvollen nächsten Schritt. Wird ein Termin während der Auswahl vergeben, bleiben Datum und andere Eingaben erhalten, während der Nutzer andere Zeiten vergleichen kann.',
          'Dokumentieren Sie den Ladezustand, leere Ergebnisse und den Umgang mit unvollständigen Eingaben. Prüfen Sie diese Zustände auch beim Bedienen mit der Tastatur.',
        ]],
        ['Den Entwurf als System übergeben', [
          'Halten Sie Bildschirmvarianten, wiederverwendbare Komponenten und deren Zustände zusammen. Ein UI-Kit sollte zeigen, wie sich Bedienelemente bei Fokus, Fehler, Auswahl und unterschiedlichen Bildschirmgrößen verhalten.',
          'Notieren Sie offene technische Fragen und welche Annahmen im Nutzertest bestätigt wurden. Das Entwicklungsteam kann darauf aufbauen und offene Fälle gemeinsam mit dem Design klären.',
        ]],
      ],
      faq: [
        ['Wie viele Screens braucht ein Prototyp?', 'So viele, wie eine konkrete Aufgabe und der häufigste Fehlerfall benötigen. Eine vollständige kurze Strecke liefert gute Beobachtungen für die weitere Entwicklung.'],
        ['Kann ich einen bestehenden Ablauf testen?', 'Ja. Wählen Sie einen Schritt mit Abbrüchen oder häufigen Rückfragen. Vergleichen Sie den Ist-Zustand mit einer prototypischen Änderung an derselben Aufgabe.'],
      ],
    },
  },
  'ai-systems': {
    name: 'KI-Assistenten und KI-Systeme',
    summary: 'Setzen Sie KI gezielt ein, etwa für häufige Kundenfragen, die Zuordnung von Anfragen oder geprüfte Antwortentwürfe.',
    outcomes: ['Assistent für eine klar umrissene Aufgabe', 'Anbindung freigegebener Wissensquellen', 'Übergaben, Testfälle und Regeln für die Kontrolle'],
    guide: {
      title: 'Einen KI-Assistenten für Ihr Unternehmen planen',
      description: 'Von der ersten Aufgabe bis zum Pilotbetrieb. So legen Sie Wissensquellen, Übergaben und Erfolgskriterien für einen KI-Assistenten fest.',
      sections: [
        ['Mit einer häufigen Aufgabe starten', [
          'Sammeln Sie typische Anfragen aus einem konkreten Bereich. Ein Support-Assistent kann etwa nach einer Bestellnummer fragen, die passende Rückgaberichtlinie anzeigen und einen Entwurf für die Antwort vorbereiten.',
          'Notieren Sie auch Fälle, die mehrdeutig sind oder individuelle Entscheidungen erfordern. Ermitteln Sie, wie viel Zeit die Bearbeitung heute beansprucht und welche Qualität eine Antwort mindestens erreichen muss.',
        ]],
        ['Vertrauenswürdige Quellen festlegen', [
          'Entscheiden Sie, welche Handbücher oder Datensätze als freigegebene Quellen dienen. Legen Sie eine verantwortliche Person für Aktualisierungen fest und machen Sie in der Antwort sichtbar, auf welche Quelle sie sich stützt.',
          'Begrenzen Sie Zugänge auf das, was für die Aufgabe erforderlich ist. Bei vertraulichen Daten sind getrennte Rollen und nachvollziehbare Zugriffsrechte wichtig.',
        ]],
        ['Übergaben und Freigaben einbauen', [
          'Definieren Sie, wann der Assistent nachfragt oder den Vorgang an einen Menschen übergibt. Widersprüchliche Informationen, Beschwerden oder Entscheidungen mit finanzieller Auswirkung sind sinnvolle Testfälle.',
          'Bei der Übergabe sollte die zuständige Person die Anfrage, relevante Quellen und den bisherigen Verlauf sehen. Geben Sie ihr eine einfache Möglichkeit, einen Entwurf zu korrigieren oder zu verwerfen.',
        ]],
        ['Im Pilotbetrieb mit echten Beispielen prüfen', [
          'Vergleichen Sie Antworten aus dem Pilotbetrieb mit einem Satz geprüfter Beispiele. Messen Sie Korrekturen, Rückfragen und die Zeit für die Kontrolle zusätzlich zur Bearbeitungsdauer.',
          'Erweitern Sie erst nach Auswertung des Piloten den Aufgabenbereich. Ein kleines Monitoring für häufige Fehler und fehlende Quellen zeigt, welcher nächste Schritt für Ihr Team sinnvoll ist.',
        ]],
      ],
      faq: [
        ['Wann lohnt sich ein KI-Assistent?', 'Wenn eine Aufgabe häufig vorkommt, geeignete Quellen vorhanden sind und gute Antworten oder Ergebnisse anhand konkreter Beispiele überprüft werden können.'],
        ['Kann der Assistent eigenständig arbeiten?', 'Das hängt von der Aufgabe ab. Für einfache Auskünfte kann eine automatische Antwort sinnvoll sein. Für Zahlungen, Freigaben oder Ausnahmen lässt sich eine menschliche Prüfung einplanen.'],
      ],
    },
  },
  dashboards: {
    name: 'Dashboards und Admin-Oberflächen',
    summary: 'Bündeln Sie Berichte aus mehreren Werkzeugen, damit Ihr Team erkennt, was Aufmerksamkeit braucht und wer den nächsten Schritt übernimmt.',
    outcomes: ['Ansichten für die wichtigsten Entscheidungen', 'Definierte Datenquellen und Kennzahlen', 'Benutzerrollen und dokumentierte Übergabe'],
    guide: {
      title: 'Ein Dashboard für operative Entscheidungen gestalten',
      description: 'So bündeln Sie Kennzahlen aus mehreren Systemen, machen den Datenstand sichtbar und leiten konkrete Aktionen ab.',
      sections: [
        ['Entscheidungen sammeln', [
          'Fragen Sie die Personen, die das Dashboard täglich nutzen, welche Entscheidung sich ihnen regelmäßig stellt. Ein Support-Team möchte vielleicht wissen, welche offenen Fälle es heute priorisieren muss.',
          'Beschreiben Sie pro Entscheidung das passende Signal und die nächste Aktion. Eine Kennzahl hat mehr Wert, wenn sich aus ihr ableiten lässt, welcher Vorgang genauer untersucht werden sollte.',
        ]],
        ['Quellen und Kennzahlen gemeinsam definieren', [
          'Halten Sie für jede Kennzahl fest, aus welchem System die Daten kommen und wie sie berechnet werden. Bei Wartezeiten ist zu klären, ob Wochenenden, Feiertage oder pausierte Fälle mitgezählt werden.',
          'Zeigen Sie den Zeitpunkt der letzten Aktualisierung. Bei Datenlücken sollte erkennbar sein, ob ein Wert fehlt, gerade verarbeitet wird oder bereits zu alt für die Entscheidung ist.',
        ]],
        ['Von der Übersicht zur Aufgabe führen', [
          'Ordnen Sie die Oberfläche nach Prioritäten. Eine Zusammenfassung kann zeigen, wo Handlungsbedarf besteht. Von dort aus sollte der Nutzer zu den betroffenen Einträgen, Filtern und Zuständigkeiten gelangen.',
          'Stellen Sie sensible Daten nur den Rollen bereit, die sie benötigen. Prüfen Sie besonders Exporte, Detailansichten und Links zu anderen Systemen, weil auch sie den Zugriff auf Informationen vermitteln.',
        ]],
        ['Mit einem normalen Arbeitstag testen', [
          'Beobachten Sie, wie jemand das Dashboard bei einer typischen Aufgabe nutzt. Er kann beispielsweise einen auffälligen Wert prüfen, die Ursache eingrenzen und den Vorgang an die zuständige Person weitergeben.',
          'Testen Sie auch verspätete Daten und unterschiedliche Zeiträume. Nutzen Sie die Ergebnisse, um die nächste Ausbaustufe und die wichtigsten Integrationen festzulegen.',
        ]],
      ],
      faq: [
        ['Kann ein Dashboard mehrere Datenquellen verbinden?', 'Ja, sofern die Daten über eine geeignete Schnittstelle oder einen vereinbarten Export zur Verfügung stehen. Aktualisierungsrhythmus und Rechte werden pro Quelle geplant.'],
        ['Wie viele Kennzahlen gehören auf die Startseite?', 'Wählen Sie die Kennzahlen, die für die häufigsten Entscheidungen den größten Wert haben. Details lassen sich über passende Filter und eigene Ansichten erreichbar machen.'],
      ],
    },
  },
  software: {
    name: 'Individuelle Software',
    summary: 'Geben Sie einem Ablauf, der zwischen Tabellen und Nachrichten verteilt ist, eine eigene Anwendung mit klaren Zuständigkeiten.',
    outcomes: ['Anwendung für den definierten Kernablauf', 'Zugriffsrechte und Integrationen nach Bedarf', 'Dokumentierte Übergabe und Test der wichtigsten Fälle'],
    guide: {
      title: 'Individuelle Software für betriebliche Abläufe planen',
      description: 'Ein Leitfaden für die erste brauchbare Version interner Werkzeuge und Kundenanwendungen.',
      sections: [
        ['Einen realen Vorgang verfolgen', [
          'Arbeiten Sie mit einem abgeschlossenen Fall. Folgen Sie seinem Weg von der ersten Anfrage bis zum Ergebnis und notieren Sie, wer Daten eingibt, Entscheidungen trifft oder fehlende Angaben ergänzt.',
          'Dokumentieren Sie die Stellen, an denen jemand zwischen Programmen wechselt oder nach dem Status fragen muss. So lassen sich die wichtigsten Anforderungen aus der praktischen Arbeit ableiten.',
        ]],
        ['Eine erste nutzbare Version abgrenzen', [
          'Wählen Sie einen Vorgang, der sich vollständig in der ersten Version erledigen lässt. Bei einer internen Freigabe kann der Umfang aus Antrag, Rückfrage, Entscheidung und Statusübersicht bestehen.',
          'Legen Sie für jede Rolle fest, welche Informationen sie sehen und verändern darf. Prüfen Sie, welche Schritte im Zweifel manuell bearbeitet werden können und welche protokolliert werden müssen.',
        ]],
        ['Daten und Schnittstellen klären', [
          'Bestimmen Sie das führende System für Kunden-, Vorgangs- und Abrechnungsdaten. Beschreiben Sie Datenimporte und Exporte, auch wenn die erste Version zunächst einzelne Schritte von Hand übernimmt.',
          'Klären Sie, wie das System auf doppelte Anfragen oder vorübergehend nicht erreichbare Schnittstellen reagiert. Legen Sie fest, wie das Team einen betroffenen Vorgang erkennt und wieder aufnimmt.',
        ]],
        ['Abnahme und Weiterentwicklung vorbereiten', [
          'Definieren Sie zur Abnahme konkrete Beispiele mit erwarteten Ergebnissen. Lassen Sie Mitarbeitende sowohl normale Vorgänge als auch Ausnahmen erproben, bevor Sie den bisherigen Ablauf umstellen.',
          'Halten Sie fest, wer nach der Übergabe Benutzer verwaltet, Änderungen anfragt und Fehler meldet. Feedback aus der ersten Nutzungsphase hilft, sinnvolle Erweiterungen zu priorisieren.',
        ]],
      ],
      faq: [
        ['Wann ist individuelle Software sinnvoll?', 'Wenn ein für Sie zentraler Ablauf dauerhaft zwischen Werkzeugen aufgeteilt ist und Anforderungen an Rollen, Daten oder Übergaben mit vorhandenen Lösungen schwer erfüllt werden.'],
        ['Können wir die vorhandenen Daten weiterverwenden?', 'In vielen Fällen ja. Prüfen lassen sich das bestehende Format, die Zugriffsrechte und die Qualität der Daten, bevor Umfang und Aufwand eines Imports vereinbart werden.'],
      ],
    },
  },
  'mobile-apps': {
    name: 'Mobile App-Entwicklung',
    summary: 'Machen Sie zentrale Funktionen Ihres Produkts auf dem Smartphone leicht zugänglich. Ausgangspunkt ist die Aufgabe, die Nutzer unterwegs erledigen wollen.',
    outcomes: ['Mobile Kernabläufe und Prototyp', 'Entwicklung für vereinbarte Plattformen', 'Tests auf passenden Geräten und Übergabe'],
    guide: {
      title: 'Mobile Apps planen und entwickeln',
      description: 'Wie Sie Kernfunktionen, Plattform und Tests für eine mobile App auswählen, die im Alltag zuverlässig funktioniert.',
      sections: [
        ['Die Aufgabe unterwegs beschreiben', [
          'Beginnen Sie mit einer konkreten Situation. Wer einen Termin unterwegs verschieben möchte, braucht einen schnellen Zugriff auf die Buchung und verständliche Alternativen zur aktuellen Uhrzeit.',
          'Beobachten Sie Geräte, Netzverbindungen und typische Unterbrechungen. Kurze Sitzungen, einhändige Bedienung und weniger Platz können andere Prioritäten setzen als die Desktop-Version.',
        ]],
        ['Plattform und erste Version auswählen', [
          'Prüfen Sie, welche Geräte Ihre Zielgruppe verwendet und welche Funktionen die App benötigt. Kamera, Push-Nachrichten, Offline-Zugriff oder tiefe Systemintegration können die Plattformwahl beeinflussen.',
          'Planen Sie eine vollständige Kernaufgabe mit kleinem Umfang. Zusätzliche Kontobereiche oder Komfortfunktionen lassen sich anhand von Rückmeldungen aus der ersten Nutzung einordnen.',
        ]],
        ['Fehlerfälle und Vertrauen mitgestalten', [
          'Zeigen Sie klar, wann Daten noch übertragen werden und wann ein Vorgang gespeichert ist. Geben Sie bei einer unterbrochenen Verbindung eine Möglichkeit, den Schritt erneut auszuführen, ohne die Eingabe zu verlieren.',
          'Fragen Sie Berechtigungen dann ab, wenn der Nutzen nachvollziehbar ist. Bieten Sie für wichtige Aufgaben sinnvolle Alternativen, wenn eine Berechtigung abgelehnt wird.',
        ]],
        ['Auf echten Geräten prüfen', [
          'Testen Sie die Kernaufgabe auf kleinen und großen Geräten, mit größerer Schrift und langsamer Verbindung. Prüfen Sie auch Telefonanrufe, Hintergrundwechsel und abgebrochene Anmeldungen.',
          'Planen Sie vor dem Start, wie Sie Abstürze und Rückmeldungen auswerten. Halten Sie fest, welche Dienste und Konten für Betrieb, Aktualisierungen und Support benötigt werden.',
        ]],
      ],
      faq: [
        ['Brauche ich eine native App?', 'Das hängt von Zielgruppe, Gerätefunktionen und Nutzungsweise ab. Für manche Aufgaben reicht ein mobiler Webauftritt. Gerätespezifische Funktionen sprechen oft für eine App.'],
        ['Kann eine App auf meinem bestehenden System aufbauen?', 'Wenn Schnittstellen, Anmeldung und Datenzugriff dafür geeignet sind, kann die App vorhandene Daten und Abläufe übernehmen. Eine technische Prüfung zeigt den konkreten Umfang.'],
      ],
    },
  },
  motion: {
    name: 'Interaktive Komponenten und Motion Design',
    summary: 'Machen Sie Übergänge und Zustandswechsel verständlich, etwa beim Vergleich von Angeboten, Öffnen von Details oder Absenden eines Formulars.',
    outcomes: ['Individuelle interaktive Komponente', 'Definierte Zustände und Bewegungsregeln', 'Tastaturbedienung und Variante mit weniger Bewegung'],
    guide: {
      title: 'Bewegung in Benutzeroberflächen sinnvoll einsetzen',
      description: 'Wie Motion Design Veränderungen erklärt, Orientierung verbessert und auch mit reduzierter Bewegung funktioniert.',
      sections: [
        ['Eine Veränderung genauer ansehen', [
          'Beobachten Sie, wo Nutzer nach einer Interaktion den Zusammenhang verlieren. Öffnet sich ein Detailpanel, hilft die Nähe zum auslösenden Element dabei, Ursprung und Ergebnis zu verbinden.',
          'Beschreiben Sie, worauf die Person achten soll und was unverändert bleibt. Bei einem Preisvergleich kann die Auswahl stabil bleiben, während sich der Preis an derselben Stelle sichtbar aktualisiert.',
        ]],
        ['Stabile Zustände definieren', [
          'Legen Sie Anfang, Ende und Zwischenzustände einer Interaktion fest. Bei schnell wiederholten Eingaben soll die Oberfläche stets die aktuelle Auswahl zeigen und keine alte Animation fortsetzen.',
          'Halten Sie Fokus und Position des Inhalts nachvollziehbar. Bei einem ausklappbaren Bereich sollten Nutzer mit Tastatur und Screenreader weiterhin wissen, welche Inhalte zum gewählten Steuerelement gehören.',
        ]],
        ['Bewegung reduzieren und Leistung prüfen', [
          'Bieten Sie für die Systemeinstellung „Bewegung reduzieren“ eine direkte Zustandsänderung an. Die zugrunde liegende Information, Auswahl und Fokusreihenfolge bleiben in beiden Varianten verfügbar.',
          'Testen Sie die Interaktion auf einem weniger leistungsfähigen Smartphone. Vermeiden Sie Änderungen, durch die beim Öffnen große Bereiche unnötig springen oder neu berechnet werden.',
        ]],
        ['Verständlichkeit anhand einer Aufgabe bewerten', [
          'Bitten Sie jemanden, ein Angebot zu vergleichen oder eine Auswahl rückgängig zu machen. Beobachten Sie, ob der Ausgang der Aktion unmittelbar zu verstehen ist.',
          'Vergleichen Sie bei Bedarf verschiedene Varianten. Wenn ein Übergang die Aufmerksamkeit verlässlich auf die richtige Stelle lenkt, erfüllt er seine Funktion.',
        ]],
      ],
      faq: [
        ['Wo lohnt sich eine Animation besonders?', 'Dort, wo sie eine räumliche oder logische Beziehung sichtbar macht, etwa zwischen einer Auswahl und dem Bereich, der sich daraufhin öffnet.'],
        ['Können interaktive Komponenten in eine bestehende Seite integriert werden?', 'Ja. Aufbau, vorhandene Komponenten und technische Rahmenbedingungen bestimmen, wie sich Verhalten und Erscheinungsbild einfügen.'],
      ],
    },
  },
  automation: {
    name: 'Workflow-Automatisierung',
    summary: 'Verbinden Sie Werkzeuge für wiederkehrende Arbeiten, sodass Informationen automatisch weitergegeben werden und Ausnahmen bei der richtigen Person landen.',
    outcomes: ['Automatisierter Ablauf mit klaren Auslösern', 'Schutz gegen doppelte Verarbeitung', 'Dokumentierte Ausnahmen und Wiederaufnahme'],
    guide: {
      title: 'Workflow-Automatisierung für Unternehmen planen',
      description: 'So entwerfen Sie robuste Abläufe mit verlässlichen Eingaben, klaren Übergaben, sicheren Wiederholungen und menschlicher Kontrolle.',
      sections: [
        ['Vom Auslöser bis zum Ergebnis', [
          'Beschreiben Sie, was einen Vorgang auslöst. Bei einer Anfrage aus einem Webformular könnte der Ablauf erst Daten prüfen, die Anfrage zuordnen und danach die zuständige Person benachrichtigen.',
          'Legen Sie fest, in welchem System das Ergebnis nachzusehen ist. Definieren Sie Mindestangaben für jeden Schritt und klären Sie, wer fehlerhafte Angaben korrigiert.',
        ]],
        ['Erneute Verarbeitung sicher machen', [
          'Vergeben Sie pro Vorgang einen stabilen Schlüssel. Wenn eine Nachricht doppelt eingeht oder ein Schritt wiederholt wird, prüft der Ablauf anhand des Schlüssels, ob der Eintrag bereits vorhanden ist.',
          'Halten Sie Bearbeitungsstand und Fehlerursache getrennt fest. So kann ein Team erkennen, ob eine Antwort gesendet wurde oder ob nur die Benachrichtigung erneut versucht werden sollte.',
        ]],
        ['Ausnahmen und Freigaben einplanen', [
          'Definieren Sie eine Warteschlange mit zuständigen Personen und den Informationen, die zur Bearbeitung gebraucht werden. Fehlende Werte und widersprüchliche Daten gehören von Anfang an in die Testfälle.',
          'Bei Bedarf kann ein KI-Schritt Texte sortieren oder Entwürfe vorbereiten. Legen Sie fest, ab welchem Punkt ein Mensch die Zuordnung prüft, insbesondere wenn eine Entscheidung Kunden oder Zahlungen betrifft.',
        ]],
        ['Ergebnisse nach dem Start messen', [
          'Vergleichen Sie Bearbeitungszeit, Korrekturen und die Anzahl manueller Rückfragen vor und nach dem Pilotbetrieb. Zählen Sie auch wiederkehrende Arbeiten für Kontrolle und Wartung.',
          'Dokumentieren Sie die Werkzeuge und Zugangsdaten, die intern verwaltet werden, sowie den Prozess zur Übernahme einer Störung. Dadurch kann Ihr Team den Ablauf weiter betreiben und später ausbauen.',
        ]],
      ],
      faq: [
        ['Wann ist n8n sinnvoll?', 'Wenn ein Workflow über verfügbare Schnittstellen mehrere Dienste verbinden soll und Ausführung, Protokolle und Ausnahmen für das Team sichtbar bleiben sollen. Einzelne Schritte können zusätzlich Code verwenden.'],
        ['Wo fange ich an?', 'Bei einer häufigen Aufgabe mit klarer Eingabe, überprüfbarem Ergebnis und zuständiger Person. Ein kleiner Pilot liefert Daten für die nächste Ausbaustufe.'],
      ],
    },
  },
  'technical-support': {
    name: 'Technische Fehleranalyse und Projektunterstützung',
    summary: 'Lassen Sie Ursachen für Probleme auf Ihrer Website, in Software oder an Schnittstellen untersuchen und eine gezielte Korrektur prüfen.',
    outcomes: ['Reproduzierbare Fehlerbeschreibung', 'Korrektur im vereinbarten Umfang', 'Prüfung benachbarter Abläufe und dokumentierte Änderungen'],
    guide: {
      title: 'Fehler auf Websites und in Webanwendungen eingrenzen',
      description: 'Eine praktische Vorgehensweise zum Reproduzieren, Diagnostizieren und Prüfen einer Korrektur.',
      sections: [
        ['Das Problem genau beschreiben', [
          'Notieren Sie URL, Gerät, Browser, Sprache, Zeitpunkt und die letzten Schritte vor dem Fehler. Dokumentieren Sie erwartetes und tatsächliches Verhalten getrennt.',
          'Ein Screenshot hilft bei der Orientierung. Eine Schrittfolge und der sichtbare Zustand vor dem Fehler helfen stärker dabei, denselben Fehler in einer Testumgebung wiederzufinden.',
        ]],
        ['Den Suchbereich verkleinern', [
          'Vergleichen Sie dieselbe Aufgabe in zwei Umgebungen, etwa mit und ohne Anmeldung oder auf einem zweiten Gerät. Prüfen Sie, ob der Fehler nur in einer Sprache, bei bestimmten Daten oder nach einer jüngeren Änderung auftritt.',
          'Ordnen Sie Fehlermeldungen dem konkreten Zeitpunkt und Vorgang zu. Entfernen Sie personenbezogene Angaben aus Beispieldaten, bevor Sie Screenshots oder Protokolle weitergeben.',
        ]],
        ['Eine gezielte Korrektur testen', [
          'Wählen Sie zuerst eine Änderung, deren Wirkung sich am reproduzierten Fehler zeigen lässt. Prüfen Sie damit die betroffene Sprache, das Gerät und die Eingaben, bei denen die Störung auftrat.',
          'Testen Sie angrenzende Funktionen wie Zurück-Navigation, Bestätigungen und bereits ausgefüllte Felder. So fällt auf, wenn die Korrektur einen anderen Teil derselben Nutzerreise beeinflusst.',
        ]],
        ['Veröffentlichung und Kontrolle vorbereiten', [
          'Dokumentieren Sie, welche Fassung getestet wurde und woran sich eine erfolgreiche Veröffentlichung erkennen lässt. Für wichtige Abläufe ist ein vorher festgelegter Rückweg hilfreich.',
          'Beobachten Sie den betroffenen Ablauf nach der Veröffentlichung. Falls der Fehler zurückkehrt, erleichtern ein Testfall und die aufgezeichnete Ursache die erneute Diagnose.',
        ]],
      ],
      faq: [
        ['Welche Angaben helfen bei einer ersten Anfrage?', 'Ein Link, die Schritte zum Fehler, das erwartete Ergebnis und möglichst eine ungefährliche Beispieleingabe. So lässt sich der Untersuchungsumfang schneller eingrenzen.'],
        ['Kann ich Unterstützung für einen Teil meines Projekts bekommen?', 'Ja. Ein klarer Einstieg ist eine betroffene Seite, ein konkreter Ablauf oder eine einzelne Schnittstelle mit nachvollziehbarem Problem.'],
      ],
    },
  },
};

export default {ui, home, about, request, store, journal, work, services};
