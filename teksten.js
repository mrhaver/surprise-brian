// Pas hier gerust de teksten aan.

window.SLOT = {
  titel: "Proost, papa!",
  tekst: "Poep ontweken, moestuin gered, stoofpot op tafel. Jij bent er helemaal klaar voor, Brian. Vrolijk kerstfeest, je mag de cadeautjes uitpakken!",
};

// Meldingen na een spel: [titel, tekst]. Bij elke nieuwe poging komt de volgende uit het rijtje.
window.MELDINGEN = {
  verloren: {
    poep: [
      ["Volle luier!", "De poepjes hebben je te pakken. Je hebt het doekje nog in je hand."],
      ["Code bruin!", "Het zit op je sokken, op de muur en in de kerstboom."],
      ["Tot aan de oksels!", "Zo'n luier waarbij je het rompertje maar gewoon weggooit."],
      ["Foute boel!", "Dat was geen chocoladekrans."],
    ],
    slakken: [
      ["Hap, slik, weg!", "De slakken hebben je kerstsalade op. Ze vragen of er ook dressing is."],
      ["Kaal geplukt!", "Je moestuin is nu een all-you-can-eat voor slakken."],
      ["Sla-loos kerstfeest!", "De mollen zitten aan tafel en jij mag afwassen."],
      ["Slakkengang!", "Je bent zojuist ingehaald door een slak. Met kerstmuts."],
    ],
    baby: [
      ["Auw, papa!", "De baby huilt, de buren zijn wakker en jij mag eruit vannacht."],
      ["Verkeerde mep!", "Dat was geen mol, dat was je eigen kind."],
      ["WHÈÈÈÈÈ!", "Een baby krijg je stil met een fles, niet met een hamer."],
    ],
    jp: [
      ["Niet J.P.!", "Die gewichtjes zijn er niet voor niks. Rennen!"],
      ["Eigen teamgenoot!", "Jullie zijn een team, weet je nog? J.P. weet het nog wel."],
      ["Slecht plan!", "J.P. doet tien herhalingen. Jij doet tien luiers."],
    ],
    rommel: [
      ["Luiersoep!", "Er zit van alles in je stoofpot, behalve eten. Dit wordt frietjes halen."],
      ["Sok au vin!", "Interessant recept, maar niemand wil een tweede bord."],
      ["Extra kruidig!", "Oma nam één hap en vroeg wat er in die luier zat."],
    ],
    volgorde: [
      ["Stoofprut!", "Alles door elkaar in de pan. Kijk eens wat er bovenin oranje is, chef."],
      ["Kookboek kwijt?", "Eerst het vlees, dan de rest. Het bier is voor in de pan, niet voor in de kok."],
      ["Nul sterren!", "De Michelin-inspecteur heeft de friteuse aangezet."],
    ],
    tijd: [
      ["Te laat!", "Iedereen heeft honger en de schoonfamilie is aan de kerstkransjes begonnen."],
      ["Aan tafel! O nee.", "De stoofpot is klaar rond Pasen."],
      ["Knorrr!", "Dat was niet de baby, dat waren de magen aan tafel."],
    ],
  },
  gewonnen: {
    pacman: ["Schone billen!", "Alle flesjes binnen en je handen zijn nog schoon. Dat lukt je nooit meer."],
    moestuin: ["Aan tafel!", "De kerstsalade is gered. De baby zit onder de modder, maar dat hoort zo."],
    keuken: ["Smullen maar!", "Stoofpot met een flinke scheut bier. Voor de kok ook een scheut."],
  },
  // Wat J.P. erbij roept als het niet gelukt is
  jp: {
    pacman: ["J.P. tilt gewichtjes. Jij tilt straks luieremmers.", "J.P.: \"Billendoekjes mee en gaan!\"", "J.P.: \"Ik ruik het tot hier, Brian.\""],
    moestuin: ["J.P.: \"Mep eens met je andere arm, die lijkt sterker.\"", "J.P.: \"Dat noem je een klap? Kijk, zó.\"", "J.P.: \"Kom op, die slak is trager dan jij. Denk ik.\""],
    keuken: ["J.P.: \"Nog tien keer roeren, en hup!\"", "J.P.: \"Ik train voor dat eten, dus schiet op.\"", "J.P. heeft de frietboer al aan de lijn."],
  },
};
