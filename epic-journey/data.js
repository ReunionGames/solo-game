/* Chronicles of the Kingdom — Standalone Epic Journey Data (v2 Full 52-Card Playable Journey)
   Sources of truth:
   - demo-14-locked-v1.md (14 locked cards verbatim)
   - full-52-entries-draft-v2.md (38 remaining cards)
   - full-52-order-workshop.md (52-card curated reveal order)
   periodCatch milestone at 10 cards so Period 7 (The Church, #10 7-4) is live when Period Catch opens. */
window.CK_EPIC_JOURNEY_DATA = {
  "STARTER_IDS": [
    "1-2",
    "4-3"
  ],
  "DEMO_14_ORDER": [
    "1-2",
    "4-3",
    "2-1",
    "4-4",
    "1-3",
    "6-1",
    "5-2",
    "3-4",
    "6-7",
    "7-4",
    "1-7",
    "5-5",
    "7-7",
    "2-3"
  ],
  "REVEAL_ORDER": [
    "1-2",
    "4-3",
    "2-1",
    "4-4",
    "1-3",
    "6-1",
    "5-2",
    "3-4",
    "6-7",
    "7-4",
    "1-7",
    "5-5",
    "7-7",
    "2-3",
    "6-3",
    "3-2",
    "1-4",
    "4-5",
    "2-2",
    "1-5",
    "4-7",
    "1-6",
    "6-8",
    "7-1",
    "5-1",
    "3-3",
    "5-3",
    "4-6",
    "2-4",
    "7-2",
    "6-5",
    "3-5",
    "2-5",
    "4-1",
    "1-8",
    "2-6",
    "6-2",
    "3-1",
    "1-9",
    "6-4",
    "5-4",
    "4-2",
    "1-10",
    "7-3",
    "5-6",
    "7-5",
    "5-7",
    "6-6",
    "5-8",
    "7-6",
    "1-1",
    "7-8"
  ],
  "GODS_PLAN_TEASER": "What could possibly have come before Yahweh created everything?",
  "GAME_MILESTONES": [
    {
      "id": "beforeAfter",
      "cards": 6,
      "slug": "before-or-after",
      "title": "Before or After",
      "settingName": "The Scribal Chamber",
      "bg": "../before-or-after/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/before-or-after.png",
      "icon": "boa",
      "howTo": "Decide whether each event happened before or after the event on the timeline.",
      "url": "../before-or-after/",
      "gate": null
    },
    {
      "id": "periodCatch",
      "cards": 10,
      "slug": "falling-cards",
      "title": "Period Catch",
      "settingName": "Period Catch",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "catch",
      "howTo": "Tap the matching period colour before each falling card reaches the bottom.",
      "url": "../falling-cards/",
      "gate": null
    },
    {
      "id": "timelineSort",
      "cards": 11,
      "slug": "tap-in-order",
      "title": "Timeline Sort",
      "settingName": "The Archivist's Courtyard",
      "bg": "../tap-in-order/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/timeline-sort.png",
      "icon": "sort",
      "howTo": "Tap the events in order from earliest to latest.",
      "url": "../tap-in-order/",
      "gate": null
    },
    {
      "id": "timelineRush",
      "cards": 13,
      "slug": "timeline-rush",
      "title": "Timeline Rush",
      "settingName": "Timeline Rush",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "rush",
      "howTo": "Place each event in the right spot on the timeline.",
      "url": "../timeline-rush/",
      "gate": null
    },
    {
      "id": "conquest",
      "cards": 52,
      "slug": "conquest",
      "title": "Conquest",
      "settingName": "Conquest",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "conquest",
      "howTo": "Place all 52 events across the full Bible timeline.",
      "url": "../conquest/",
      "gate": null
    }
  ],
  "MINI_GAMES": [
    {
      "id": "discovery",
      "cards": 0,
      "slug": "discovery",
      "title": "Discovery",
      "settingName": "Card Discovery",
      "howTo": "Place events on the timeline to unlock your next card in the Epic Journey.",
      "url": "../discovery/?journey=1",
      "framed": true,
      "gate": null
    },
    {
      "id": "beforeAfter",
      "cards": 6,
      "slug": "before-or-after",
      "title": "Before or After",
      "settingName": "The Scribal Chamber",
      "bg": "../before-or-after/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/before-or-after.png",
      "icon": "boa",
      "howTo": "Decide whether each event happened before or after the event on the timeline.",
      "url": "../before-or-after/",
      "gate": null
    },
    {
      "id": "periodCatch",
      "cards": 10,
      "slug": "falling-cards",
      "title": "Period Catch",
      "settingName": "Period Catch",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "catch",
      "howTo": "Tap the matching period colour before each falling card reaches the bottom.",
      "url": "../falling-cards/",
      "gate": null
    },
    {
      "id": "timelineSort",
      "cards": 11,
      "slug": "tap-in-order",
      "title": "Timeline Sort",
      "settingName": "The Archivist's Courtyard",
      "bg": "../tap-in-order/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/timeline-sort.png",
      "icon": "sort",
      "howTo": "Tap the events in order from earliest to latest.",
      "url": "../tap-in-order/",
      "gate": null
    },
    {
      "id": "timelineRush",
      "cards": 13,
      "slug": "timeline-rush",
      "title": "Timeline Rush",
      "settingName": "Timeline Rush",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "rush",
      "howTo": "Place each event in the right spot on the timeline.",
      "url": "../timeline-rush/",
      "gate": null
    },
    {
      "id": "periodBlitz",
      "cards": 10,
      "slug": "period-blitz",
      "title": "Period Blitz",
      "settingName": "Period Blitz",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "catch",
      "howTo": "Three-column falling card blitz across every Bible period.",
      "url": "../period-blitz/",
      "gate": {
        "type": "fcLevel",
        "level": 4,
        "label": "Hit a streak of 15 on Fast in Period Catch to unlock Period Blitz"
      }
    },
    {
      "id": "conquest",
      "cards": 52,
      "slug": "conquest",
      "title": "Conquest",
      "settingName": "Conquest",
      "bg": "./assets/scroll-bg.webp",
      "emblem": "",
      "icon": "conquest",
      "howTo": "Place all 52 events across the full Bible timeline.",
      "url": "../conquest/",
      "gate": null
    }
  ],
  "PERIODS": [
    {
      "num": 1,
      "name": "The Beginning",
      "color": "#013a8f",
      "intro": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation. Humans and rebellious spiritual beings turn against God, which brings death, violence, and division into the world. Even so, God promises a rescuing son to crush the serpent, and he calls Abraham to begin the family that will bring his blessing to every nation.",
      "introLead": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation."
    },
    {
      "num": 2,
      "name": "The Exodus",
      "color": "#4f246e",
      "intro": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom. At Mount Sinai he gives Israel his law and has them build the tabernacle so he can live among his people again, as he did in Eden. Fear keeps the first generation out of the promised land, yet God brings the next generation across the Jordan under Joshua and sets the pattern for the greater rescue Jesus will bring.",
      "introLead": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom."
    },
    {
      "num": 3,
      "name": "The Judges",
      "color": "#7b1c17",
      "intro": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out. The stories of Jericho and Gideon show that victory belongs to God, while Samson shows how badly even Israel's rescuers need saving themselves. In the middle of all that failure, God welcomes outsiders like Rahab and Ruth into his family and calls young Samuel to prepare the way for the kings to come.",
      "introLead": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out."
    },
    {
      "num": 4,
      "name": "The Kings",
      "color": "#c65503",
      "intro": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath. God promises David an everlasting kingdom through a chosen descendant, and David's son Solomon builds a permanent temple for God's presence. When Solomon and later kings turn to other gods, the kingdom splits, and though God shows mercy to Nineveh through Jonah, the northern kingdom eventually falls to Assyria.",
      "introLead": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath."
    },
    {
      "num": 5,
      "name": "The Exile",
      "color": "#6b4500",
      "intro": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile. Even in a foreign empire, God stays king over every nation and protects faithful people like Daniel, his friends, and Queen Esther. In time, God moves the kings of Persia to send the Jews home to rebuild the temple and Jerusalem's walls, so his people and his promises are still standing when the Messiah arrives.",
      "introLead": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile."
    },
    {
      "num": 6,
      "name": "The Messiah",
      "color": "#105310",
      "intro": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David. He passes the wilderness tests that Adam and Israel failed, chooses twelve disciples, and confronts sickness and the powers of darkness with the arrival of God's kingdom. At the cross he gives his life as the Passover Lamb, rises from the dead to conquer darkness and death, and sends his disciples out to welcome everyone into God's family.",
      "introLead": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David."
    },
    {
      "num": 7,
      "name": "The Church",
      "color": "#017083",
      "intro": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages. Even when persecution scatters the early believers, the message spreads further, Paul is converted, and Gentiles like Cornelius are welcomed into God's family. Jesus returns to raise the dead and judge the world and the story finishes where God's plan began: heaven and earth are reunited, and God's redeemed family lives and rules with him forever in the New Jerusalem.",
      "introLead": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages."
    }
  ],
  "CARDS": [
    {
      "id": "1-1",
      "slotNum": 1,
      "revealNum": 51,
      "period": 1,
      "number": 1,
      "title": "God's Plan to Create a Holy Family",
      "verse": "Ephesians 1:4–5",
      "front": "../discovery/cards/front/1-1-gods-plan-to-create-a-holy-family.webp",
      "back": "../discovery/cards/back/1-1-gods-plan-to-create-a-holy-family.webp",
      "reveal": "../discovery/cards/mystery/1-1-gods-plan-to-create-a-holy-family.webp",
      "locked14": false,
      "opener": "Before creation even began, Yahweh planned through his Son to adopt a holy family to live and rule with him forever.",
      "paragraphs": [
        "Before the beginning of time itself — before Yahweh ever spoke the heavens and earth into being — his loving purpose was already set. Long before there was a star in the sky or a garden in Eden, Yahweh planned through his beloved Son to create an [adopted family ⓘ] — holy, blameless, and deeply loved — to live with him, reflect his image, and share in his good rule forever.",
        "Nothing in the entire Bible was ever Plan B. Creation, Abraham, David, the cross, the resurrection, and the welcoming of every nation were all unfolding the joyful dream Yahweh held before the foundation of the world. From the very first heartbeat of eternity, Yahweh wanted a holy family around his table — a dream that opens the story of Creation and reaches its fulfilment in the everlasting home he prepares for them."
      ],
      "closingBeat": null,
      "popoverIds": [
        "1-1-adopted-family"
      ]
    },
    {
      "id": "1-2",
      "slotNum": 2,
      "revealNum": 1,
      "period": 1,
      "number": 2,
      "title": "Creation of Heavens and Earth",
      "verse": "Genesis 1",
      "front": "../discovery/cards/front/1-2-creation-of-heavens-and-earth.webp",
      "back": "../discovery/cards/back/1-2-creation-of-heavens-and-earth.webp",
      "reveal": "../discovery/cards/mystery/1-2-creation-of-heavens-and-earth.webp",
      "locked14": true,
      "opener": "Yahweh makes a good world — and creates humanity to live and rule with him.",
      "paragraphs": [
        "The story begins with [Yahweh ⓘ] creating the heavens and the earth — the skies above and the land below. He makes spiritual beings to rule the heavens on his behalf, and he creates human beings in his own image to rule the earth. In the ancient world, a king would place an image or statue of himself in a territory to show who ruled there. Saying humans are made in Yahweh's image means we were designed to represent him — caring for his world and spreading his good kingdom across all of creation.",
        "Right at the centre is Eden, set on [God's mountain ⓘ] where heaven and earth overlap — created to be a flourishing home where Yahweh, his spiritual family, and humanity live and walk together in the same space forever."
      ],
      "closingBeat": "Everything is good, whole, and at peace — how will humanity rule the kingdom Yahweh has entrusted to them?",
      "popoverIds": [
        "1-2-yahweh",
        "1-2-god-s-mountain"
      ]
    },
    {
      "id": "1-3",
      "slotNum": 3,
      "revealNum": 5,
      "period": 1,
      "number": 3,
      "title": "The Fall and the Promise",
      "verse": "Genesis 3",
      "front": "../discovery/cards/front/1-3-the-fall-and-the-promise.webp",
      "back": "../discovery/cards/back/1-3-the-fall-and-the-promise.webp",
      "reveal": "../discovery/cards/mystery/1-3-the-fall-and-the-promise.webp",
      "locked14": true,
      "opener": "Adam and Eve rebel alongside the serpent — yet Yahweh immediately promises a saving son.",
      "paragraphs": [
        "In the garden of Eden, a crafty spiritual rebel — the serpent — tempts Adam and Eve to distrust Yahweh and seize wisdom on their own terms. They eat the forbidden fruit, joining the serpent's rebellion and fracturing the bond between heaven and earth. Separation and death enter Yahweh's good world, and humanity is driven east out of Eden's garden.",
        "Yet even as he names the bitter cost of their rebellion, Yahweh refuses to abandon his human family. He speaks a startling promise straight to the serpent: one day, a saving son born of the woman will rise up to undo the serpent's ruin and finish the fight by [crushing the serpent ⓘ]."
      ],
      "closingBeat": "Who will this promised rescuer be — and what will it cost him to undo Eden's ruin?",
      "popoverIds": [
        "1-3-crushing-the-serpent"
      ]
    },
    {
      "id": "1-4",
      "slotNum": 4,
      "revealNum": 17,
      "period": 1,
      "number": 4,
      "title": "The Sons of God Rebel",
      "verse": "Genesis 6:1–7",
      "front": "../discovery/cards/front/1-4-the-sons-of-god-rebel.webp",
      "back": "../discovery/cards/back/1-4-the-sons-of-god-rebel.webp",
      "reveal": "../discovery/cards/mystery/1-4-the-sons-of-god-rebel.webp",
      "locked14": false,
      "opener": "Rebellious spiritual beings cross boundaries with humanity, producing violent warrior giants called the Nephilim.",
      "paragraphs": [
        "Human rebellion in Eden is not the only mutiny in Yahweh's creation. Some of the spiritual beings Yahweh made to rule the heavens on his behalf — called \"the sons of God\" — also rebel against their Creator. Crossing the boundary between heaven and earth, they take human women and father a terrifying breed of violent warrior giants known as the [Nephilim ⓘ].",
        "Instead of heaven and earth overlapping in peace as Yahweh designed in Eden, rogue spiritual rulers corrupt humanity and fill the earth with bloodshed and pride. Both realms of creation — the skies above and the land below — are now tangled in rebellion against their Maker. With violence spiralling out of control across the whole world, what will Yahweh do to stop the darkness?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "1-4-nephilim"
      ]
    },
    {
      "id": "1-5",
      "slotNum": 5,
      "revealNum": 20,
      "period": 1,
      "number": 5,
      "title": "The Flood and Noah's Ark",
      "verse": "Genesis 6–8",
      "front": "../discovery/cards/front/1-5-the-flood-and-noahs-ark.webp",
      "back": "../discovery/cards/back/1-5-the-flood-and-noahs-ark.webp",
      "reveal": "../discovery/cards/mystery/1-5-the-flood-and-noahs-ark.webp",
      "locked14": false,
      "opener": "Grieved by humanity's wickedness, Yahweh cleanses the earth with a flood and rescues Noah's family.",
      "paragraphs": [
        "Humanity's spiral into corruption and violence grows so complete that every intention of the human heart turns towards evil. Deeply grieved — never cold or gleeful — Yahweh decides to wipe the ruined world clean with a great flood. Yet grace shines right through the judgement: Yahweh calls faithful Noah to build an ark, rescuing Noah's family and the creatures inside so creation itself can begin again.",
        "As the floodwaters recede and dry ground reappears, it looks like a fresh Genesis 1 — a renewed creation entrusted once more to humanity. Yahweh even sets a rainbow in the clouds as a sign that he will never flood the whole earth again. Yet the flood washed the world outside, not the human heart within — and this fresh start will not hold for long."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "1-6",
      "slotNum": 6,
      "revealNum": 22,
      "period": 1,
      "number": 6,
      "title": "The Tower of Babel",
      "verse": "Genesis 11, Deut 32:7–8",
      "front": "../discovery/cards/front/1-6-the-tower-of-babel.webp",
      "back": "../discovery/cards/back/1-6-the-tower-of-babel.webp",
      "reveal": "../discovery/cards/mystery/1-6-the-tower-of-babel.webp",
      "locked14": false,
      "opener": "Humanity builds a tower to reach heaven on its own terms, so Yahweh scatters the nations.",
      "paragraphs": [
        "Rather than spreading across the earth to reflect Yahweh's good rule as they were made to do, humanity bands together on a plain in Babylon to make a name for themselves. They build a massive, mountain-shaped tower — trying to pull heaven and earth back together on their own terms without Yahweh as their God. In response, Yahweh confuses their languages, scatters them into separate nations, and hands those nations over to created [spiritual rulers ⓘ].",
        "It is the third great rebellion of Genesis, and the cost is severe: humanity is now fractured by language, geography, and rival spiritual powers. Yet Yahweh has not given up on reclaiming the world he made. If he has handed the rebellious nations over for a season, how will he ever win them all back into one family?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "1-6-spiritual-rulers"
      ]
    },
    {
      "id": "1-7",
      "slotNum": 7,
      "revealNum": 11,
      "period": 1,
      "number": 7,
      "title": "The Call of Abram",
      "verse": "Genesis 12, 15, 17",
      "front": "../discovery/cards/front/1-7-the-call-of-abram.webp",
      "back": "../discovery/cards/back/1-7-the-call-of-abram.webp",
      "reveal": "../discovery/cards/mystery/1-7-the-call-of-abram.webp",
      "locked14": true,
      "opener": "Yahweh chooses Abram and promises him a son, a nation, and a blessing for all humanity.",
      "paragraphs": [
        "In a world that has walked away from its Creator, Yahweh starts his rescue plan with one ordinary, childless man named Abram. Yahweh chooses to be Abram's God and invites him to leave everything familiar behind for a promised land. Alongside that call, Yahweh pledges to give Abram a chosen son, build a great nation from his family, and pour out a [blessing for all nations ⓘ] through his line.",
        "At Creation, Yahweh made humanity to spread his good kingdom across the earth; after the Fall, he begins inviting people back into that calling through one family. Yet Abram and his wife Sarai are already old and have no children at all."
      ],
      "closingBeat": "How will Yahweh keep a world-changing promise when the couple he chose cannot even start a family?",
      "popoverIds": [
        "1-7-blessing-for-all-nations"
      ]
    },
    {
      "id": "1-8",
      "slotNum": 8,
      "revealNum": 35,
      "period": 1,
      "number": 8,
      "title": "The Sacrifice of Isaac",
      "verse": "Genesis 22",
      "front": "../discovery/cards/front/1-8-the-sacrifice-of-isaac.webp",
      "back": "../discovery/cards/back/1-8-the-sacrifice-of-isaac.webp",
      "reveal": "../discovery/cards/mystery/1-8-the-sacrifice-of-isaac.webp",
      "locked14": false,
      "opener": "Yahweh tests Abraham with his beloved son Isaac — then provides a ram as a substitute.",
      "paragraphs": [
        "After years of waiting, Abraham and Sarah (formerly Sarai) finally hold Isaac, their miraculous, beloved promised son — the child through whom Yahweh's blessing to the whole world is meant to come. Then Yahweh gives Abraham an agonising test: take Isaac up a mountain and offer him as a sacrifice. Trusting that Yahweh can somehow keep his promise even through death, Abraham climbs the mountain and raises the knife — until Yahweh's angel calls out to stop him.",
        "Looking up, Abraham spots a ram caught by its horns in a thicket and offers it in place of his innocent son, naming the mountain \"[Yahweh provides ⓘ]\". Long before the New Testament, this moment stamps a deep pattern into the Bible's story: a father willing to give his beloved son, and Yahweh himself supplying the substitute. Could there come a day when a greater beloved Son walks up a hill with no ram to take his place?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "1-8-yahweh-provides"
      ]
    },
    {
      "id": "1-9",
      "slotNum": 9,
      "revealNum": 39,
      "period": 1,
      "number": 9,
      "title": "Jacob Steals the Blessing",
      "verse": "Genesis 27",
      "front": "../discovery/cards/front/1-9-jacob-steals-the-blessing.webp",
      "back": "../discovery/cards/back/1-9-jacob-steals-the-blessing.webp",
      "reveal": "../discovery/cards/mystery/1-9-jacob-steals-the-blessing.webp",
      "locked14": false,
      "opener": "Both Isaac and Jacob rebel in deceit, yet Yahweh's promised blessing still runs through flawed people.",
      "paragraphs": [
        "Yahweh had already told Rebekah that his promised blessing would pass through their younger twin, Jacob, rather than his older brother Esau. Yet in stubborn rebellion against Yahweh's word, ageing, blind Isaac decides to bless his favourite son Esau anyway. Equally rebellious, Jacob disguises himself in goatskins, lies straight to his father's face, and steals the blessing by trickery.",
        "Nobody in the room looks heroic — the whole household is tangled in favouritism, deceit, and broken trust, forcing Jacob to flee for his life. Yet Yahweh's rescue plan never depended on finding a spotless family; he stays faithful to his promise even while patiently reshaping a schemer like Jacob into \"Israel\", father of the twelve tribes. How will Yahweh turn such a fractured family into a blessing for the whole world?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "1-10",
      "slotNum": 10,
      "revealNum": 43,
      "period": 1,
      "number": 10,
      "title": "Joseph Rules Egypt",
      "verse": "Genesis 37, 39–41",
      "front": "../discovery/cards/front/1-10-joseph-rules-egypt.webp",
      "back": "../discovery/cards/back/1-10-joseph-rules-egypt.webp",
      "reveal": "../discovery/cards/mystery/1-10-joseph-rules-egypt.webp",
      "locked14": false,
      "opener": "Betrayed and falsely imprisoned, Jacob's son Joseph is exalted to Pharaoh's right hand to rule Egypt.",
      "paragraphs": [
        "Jacob's favourite son, Joseph, is envied by his own brothers, stripped of his coat, and sold as a slave into Egypt. There, staying faithful to Yahweh only lands him falsely accused by his master's wife and thrown into a dark Egyptian prison. Yet Yahweh stays with Joseph through every betrayal, giving him wisdom to interpret Pharaoh's troubling dreams of a coming seven-year famine.",
        "In a single day, Joseph is lifted from the dungeon, clothed in royal robes, and seated at Pharaoh's right hand to rule over all Egypt and store grain that saves countless lives — including his own starving family. That is how Israel's twelve tribes first come to settle in Egypt, where they will grow into a great nation. Even when humans mean evil, Yahweh weaves betrayal into rescue — and Joseph's rise from suffering to the right hand of the throne quietly points forward to an even greater Redeemer."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "2-1",
      "slotNum": 11,
      "revealNum": 3,
      "period": 2,
      "number": 1,
      "title": "The Plagues and Passover",
      "verse": "Exodus 7–12",
      "front": "../discovery/cards/front/2-1-the-plagues-and-passover.webp",
      "back": "../discovery/cards/back/2-1-the-plagues-and-passover.webp",
      "reveal": "../discovery/cards/mystery/2-1-the-plagues-and-passover.webp",
      "locked14": true,
      "opener": "Yahweh defeats Egypt's gods and rescues everyone sheltered beneath the blood of a Passover lamb.",
      "paragraphs": [
        "Israel has been trapped in bitter slavery under Egypt's Pharaoh, who claims to rule like a god himself. Through Moses, Yahweh sends ten devastating plagues across Egypt — confronting and humbling the spiritual powers Egypt worships. On the final night, a deadly judgement sweeps through the land, yet Yahweh gives his people a way of safety: every household that shelters beneath the blood of a [Passover lamb ⓘ], given in their place, is spared.",
        "Yahweh isn't just freeing Israel from Pharaoh — he is rescuing them from rival gods too, bought at the cost of a substitute. He is pulling a people out of slavery so they can know him and live under his good rule again."
      ],
      "closingBeat": "If a lamb's blood could shelter Israel for one night in Egypt, could a greater substitute one day rescue people from death itself?",
      "popoverIds": [
        "2-1-passover-lamb"
      ]
    },
    {
      "id": "2-2",
      "slotNum": 12,
      "revealNum": 19,
      "period": 2,
      "number": 2,
      "title": "Moses Parts the Sea",
      "verse": "Exodus 13–14",
      "front": "../discovery/cards/front/2-2-moses-parts-the-sea.webp",
      "back": "../discovery/cards/back/2-2-moses-parts-the-sea.webp",
      "reveal": "../discovery/cards/mystery/2-2-moses-parts-the-sea.webp",
      "locked14": false,
      "opener": "Yahweh parts the sea so Israel leaves slavery behind and walks into a new life of freedom.",
      "paragraphs": [
        "After the Passover night, Moses leads Israel out of Egypt — only for Pharaoh to change his mind and thunder after them with his war chariots. Trapped between an angry army and deep water, the people panic. Then Yahweh tells Moses to stretch out his hand: a mighty wind splits the sea into walls of water, and Israel walks across on dry ground while Pharaoh's chasing forces are swept away behind them.",
        "Passing through the waters marks a clean break with the past. Israel enters the sea as terrified slaves and emerges on the far shore as a free people belonging to Yahweh alone. Freed from Egypt's grip at last, how will this newly rescued nation learn to live with the God who saved them?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "2-3",
      "slotNum": 13,
      "revealNum": 14,
      "period": 2,
      "number": 3,
      "title": "Ten Commandments and Golden Calf",
      "verse": "Exodus 19–20, 32",
      "front": "../discovery/cards/front/2-3-ten-commandments-and-golden-calf.webp",
      "back": "../discovery/cards/back/2-3-ten-commandments-and-golden-calf.webp",
      "reveal": "../discovery/cards/mystery/2-3-ten-commandments-and-golden-calf.webp",
      "locked14": true,
      "opener": "Yahweh enters a covenant with Israel at Sinai — and within weeks they worship a golden calf.",
      "paragraphs": [
        "Freshly rescued from Egypt, Israel gathers at the foot of Mount Sinai, where Yahweh speaks from fire and cloud. He introduces himself by name — [I am Yahweh, your God ⓘ] — gives them the Ten Commandments, and invites them into a binding [covenant ⓘ], showing how to live once again as his true image and likeness in the world. Yet while Moses is still up on the mountain, the people grow impatient, melt down their gold, and worship a lifeless statue shaped like a calf.",
        "Humanity was created to be Yahweh's living image on earth — yet within weeks of being freed, Israel trades the living God for a golden statue made by their own hands."
      ],
      "closingBeat": "If even a rescued nation cannot stay faithful to Yahweh for forty days, how will humanity ever learn to reflect him truly?",
      "popoverIds": [
        "2-3-i-am-yahweh-your-god",
        "2-3-covenant"
      ]
    },
    {
      "id": "2-4",
      "slotNum": 14,
      "revealNum": 29,
      "period": 2,
      "number": 4,
      "title": "The Tabernacle and the Ark",
      "verse": "Exodus 35–40",
      "front": "../discovery/cards/front/2-4-the-tabernacle-and-the-ark.webp",
      "back": "../discovery/cards/back/2-4-the-tabernacle-and-the-ark.webp",
      "reveal": "../discovery/cards/mystery/2-4-the-tabernacle-and-the-ark.webp",
      "locked14": false,
      "opener": "Israel builds a portable tent and golden ark so Yahweh can once again live among his people.",
      "paragraphs": [
        "Even after Israel's failure with the golden calf, Yahweh forgives them and gives them blueprints for a sacred tent called the [Tabernacle ⓘ]. Inside its innermost room sits the Ark of the Covenant — a gold-covered chest that served as Yahweh's royal footstool, representing Yahweh's presence and partnership with Israel. When the work is finished, Yahweh's glorious cloud settles over the tent and fills it completely.",
        "Ever since Adam and Eve left Eden, humanity had lived outside Yahweh's direct presence. Now, woven with cherubim and garden imagery, the Tabernacle becomes a travelling Eden right in the middle of Israel's camp — Yahweh moving back in with his people on the road. With the Creator pitching his tent among them, Israel now has Yahweh himself leading the way home to the promised land."
      ],
      "closingBeat": null,
      "popoverIds": [
        "2-4-tabernacle"
      ]
    },
    {
      "id": "2-5",
      "slotNum": 15,
      "revealNum": 33,
      "period": 2,
      "number": 5,
      "title": "12 Spies and Israel's Rebellion",
      "verse": "Numbers 13–14",
      "front": "../discovery/cards/front/2-5-12-spies-and-israels-rebellion.webp",
      "back": "../discovery/cards/back/2-5-12-spies-and-israels-rebellion.webp",
      "reveal": "../discovery/cards/mystery/2-5-12-spies-and-israels-rebellion.webp",
      "locked14": false,
      "opener": "Terrified by reports of Nephilim giants in Canaan, Israel refuses to trust Yahweh and rebels.",
      "paragraphs": [
        "At last Israel stands right on the border of the land Yahweh promised to Abraham, and Moses sends twelve spies ahead to scout it out. They return carrying giant clusters of grapes from a rich, fertile land — yet ten of the spies panic the camp with a terrifying report: the cities are fortified, and descendants of the violent Nephilim — [giants in the land ⓘ] — live there.",
        "Only Joshua and Caleb urge the people to trust Yahweh, who crushed Egypt and parted the sea. Instead, Israel rebels in fear and talks of going back to Egypt, choosing terror over Yahweh's promise. Because they refuse to enter, an entire generation will wander the wilderness for forty years — who will finally have the courage to face the giants and step into the promised land?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "2-5-giants-in-the-land"
      ]
    },
    {
      "id": "2-6",
      "slotNum": 16,
      "revealNum": 36,
      "period": 2,
      "number": 6,
      "title": "Entering the Promised Land",
      "verse": "Joshua 1–4",
      "front": "../discovery/cards/front/2-6-entering-the-promised-land.webp",
      "back": "../discovery/cards/back/2-6-entering-the-promised-land.webp",
      "reveal": "../discovery/cards/mystery/2-6-entering-the-promised-land.webp",
      "locked14": false,
      "opener": "After forty years in the wilderness, Joshua leads a new generation through the Jordan into the promised land.",
      "paragraphs": [
        "Forty years of wandering pass until the rebellious older generation has died in the desert, leaving a new generation ready to trust Yahweh. Moses hands leadership to faithful Joshua — one of the two spies who believed Yahweh's promise decades earlier. As the priests carrying the Ark step into the flooded Jordan River, Yahweh stops the waters upstream just like at the Red Sea, and Israel crosses on dry ground into the promised land.",
        "At last, the land promised to Abraham lies right beneath Israel's feet, along with the task of driving out the violent giants and their corrupt allies so Yahweh's good kingdom can take root there. Crossing the Jordan marks a brand-new beginning for Israel — yet straight ahead stands the first great walled city of the land, shut tight against them. How will Yahweh win their very first battle?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "3-1",
      "slotNum": 17,
      "revealNum": 38,
      "period": 3,
      "number": 1,
      "title": "The Fall of Jericho",
      "verse": "Joshua 5–6",
      "front": "../discovery/cards/front/3-1-the-fall-of-jericho.webp",
      "back": "../discovery/cards/back/3-1-the-fall-of-jericho.webp",
      "reveal": "../discovery/cards/mystery/3-1-the-fall-of-jericho.webp",
      "locked14": false,
      "opener": "Israel obeys Yahweh's strange battle plan and Jericho's walls collapse — while faithful Rahab is spared.",
      "paragraphs": [
        "Jericho is a heavily fortified Canaanite stronghold, shut tight in terror of Israel's God. Yet Yahweh gives Joshua a battle plan no military general would ever invent: march silently around the city once a day for six days with the Ark, then seven times on the seventh day, blow the trumpets, and shout. Israel obeys Yahweh's way — and Jericho's massive walls come crashing flat to the ground.",
        "Right inside the fallen city, one house stands untouched: the home of Rahab, a Gentile Canaanite woman who hid Israel's spies because she trusted Yahweh as the true God of heaven and earth. Rahab and her family are rescued and welcomed into Israel — another bright sign that Yahweh's mercy reaches outsiders who turn to him. Yet Israel's real test is still ahead: winning the rest of its battles Yahweh's way, rather than copying the nations around them."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "3-2",
      "slotNum": 18,
      "revealNum": 16,
      "period": 3,
      "number": 2,
      "title": "Gideon and the 300 Defeat Midian",
      "verse": "Judges 6–7",
      "front": "../discovery/cards/front/3-2-gideon-and-the-300-defeat-midian.webp",
      "back": "../discovery/cards/back/3-2-gideon-and-the-300-defeat-midian.webp",
      "reveal": "../discovery/cards/mystery/3-2-gideon-and-the-300-defeat-midian.webp",
      "locked14": false,
      "opener": "Yahweh shrinks Gideon's army to 300 men and wins a miraculous victory with torches and trumpets.",
      "paragraphs": [
        "Oppressed by Midianite raiders who strip their crops bare, Israel cries out for help, and Yahweh calls an unlikely, fearful farmer named Gideon to lead them. Thirty-two thousand soldiers answer the call — far too many, Yahweh says, or Israel will boast that they saved themselves. Yahweh whittles the force down to just 300 men armed not with swords, but with clay jars, flaming torches, trumpets, and a deafening shout.",
        "In the dead of night, Gideon's tiny band surrounds the vast enemy camp, smashes the jars, lifts the torches, and blows the trumpets — and Yahweh throws Midian into total panic. In Yahweh's kingdom, victory never belongs to brute human strength or big armies, but to trusting the living God. Yet when peace returns, Israel will still have to remember who actually saved them."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "3-3",
      "slotNum": 19,
      "revealNum": 26,
      "period": 3,
      "number": 3,
      "title": "Samson Destroys Dagon's Temple",
      "verse": "Judges 13–16",
      "front": "../discovery/cards/front/3-3-samson-destroys-dagons-temple.webp",
      "back": "../discovery/cards/back/3-3-samson-destroys-dagons-temple.webp",
      "reveal": "../discovery/cards/mystery/3-3-samson-destroys-dagons-temple.webp",
      "locked14": false,
      "opener": "Gifted with immense strength, flawed Samson brings down the Philistine temple of Dagon in his death.",
      "paragraphs": [
        "When the Philistines dominate Israel, Yahweh raises up Samson, blessing him with extraordinary physical strength to deliver his people. Yet instead of reflecting Yahweh's character, Samson acts impulsively, chasing selfish desires and behaving much like the violent, self-serving strongmen the Philistines admired. Betrayed, blinded, and chained in prison, Samson is dragged out to entertain cheering crowds inside the temple of the Philistine god Dagon.",
        "Standing between the massive pillars, Samson finally cries out to Yahweh for strength one last time. He pushes with all his might, collapsing the temple roof and killing three thousand Philistines along with himself. Even through a deeply flawed hero, Yahweh humbles a rival god — yet Samson's tragic life leaves Israel desperate for a leader whose heart actually matches Yahweh's."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "3-4",
      "slotNum": 20,
      "revealNum": 8,
      "period": 3,
      "number": 4,
      "title": "Boaz Redeems Ruth",
      "verse": "Ruth 1–4",
      "front": "../discovery/cards/front/3-4-boaz-redeems-ruth.webp",
      "back": "../discovery/cards/back/3-4-boaz-redeems-ruth.webp",
      "reveal": "../discovery/cards/mystery/3-4-boaz-redeems-ruth.webp",
      "locked14": true,
      "opener": "Boaz marries and redeems Ruth, welcoming an outsider from rival Moab right into Yahweh's family.",
      "paragraphs": [
        "During a dark and chaotic time in Israel, a widowed Gentile (someone from outside Israel) from the rival nation of Moab refuses to abandon her grieving Israelite mother-in-law, Naomi. Ruth chooses to trust Yahweh and travel back to Bethlehem with nothing to her name. There, a generous landowner named Boaz steps forward as her [kinsman-redeemer ⓘ] — marrying Ruth, loving her as part of Yahweh's people, and giving her children and a lasting inheritance.",
        "At a time when Israel keeps forgetting Yahweh's goodness, one faithful man reflects Yahweh's own heart by rescuing a vulnerable outsider. Even better, Ruth's son becomes the grandfather of King David himself — weaving a former outsider right into Israel's royal family tree."
      ],
      "closingBeat": "If Yahweh welcomes a Moabite widow into the very line of kings, who else might he one day invite into his family?",
      "popoverIds": [
        "3-4-kinsman-redeemer"
      ]
    },
    {
      "id": "3-5",
      "slotNum": 21,
      "revealNum": 32,
      "period": 3,
      "number": 5,
      "title": "God Calls Samuel in the Tabernacle",
      "verse": "1 Samuel 1–3",
      "front": "../discovery/cards/front/3-5-god-calls-samuel-in-the-tabernacle.webp",
      "back": "../discovery/cards/back/3-5-god-calls-samuel-in-the-tabernacle.webp",
      "reveal": "../discovery/cards/mystery/3-5-god-calls-samuel-in-the-tabernacle.webp",
      "locked14": false,
      "opener": "Hannah gives her promised son Samuel to Yahweh, who calls him as a faithful prophet and priestly servant.",
      "paragraphs": [
        "In a dark season when Israel's priests are corrupt and Yahweh's voice seems rare, a heartbroken, childless woman named Hannah pours out her prayer at the Tabernacle. Yahweh answers by giving her a son, Samuel — and in deep gratitude, Hannah sacrificially gives her one and only promised child back to serve in Yahweh's house. One night, while young Samuel sleeps beside the Ark, Yahweh calls his name aloud.",
        "From that night on, Samuel grows into a deeply faithful prophet and priestly servant whose words never fall to the ground. Through one faithful mother's prayer and one listening boy, Yahweh begins turning the page on the chaos of the Judges. Yet Israel is growing restless for a different kind of leader — a king of its own."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "4-1",
      "slotNum": 22,
      "revealNum": 34,
      "period": 4,
      "number": 1,
      "title": "Saul Becomes King",
      "verse": "1 Samuel 8–11",
      "front": "../discovery/cards/front/4-1-saul-becomes-king.webp",
      "back": "../discovery/cards/back/4-1-saul-becomes-king.webp",
      "reveal": "../discovery/cards/mystery/4-1-saul-becomes-king.webp",
      "locked14": false,
      "opener": "Israel rejects Yahweh as king and asks for a towering warrior ruler — so Yahweh gives them Saul.",
      "paragraphs": [
        "Tired of trusting a heavenly King and longing to look like the surrounding nations, Israel demands that Samuel give them a human king to fight their battles. Yahweh tells Samuel plainly: it is not Samuel they have rejected, but Yahweh himself as their King. Yahweh grants their request and gives them Saul — a tall, striking warrior who towers head and shoulders above everyone else, just like the towering heroes the nations admire.",
        "At first Saul wins impressive victories, yet his heart soon turns selfish, jealous, and violent — acting more like the oppressive giants Israel feared than a shepherd reflecting Yahweh's character. Israel got the exact kind of king they asked for, and it nearly tears the nation apart. What kind of king will Yahweh choose next when he looks at the heart instead of the height?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "4-2",
      "slotNum": 23,
      "revealNum": 42,
      "period": 4,
      "number": 2,
      "title": "David Defeats Goliath",
      "verse": "1 Samuel 17",
      "front": "../discovery/cards/front/4-2-david-defeats-goliath.webp",
      "back": "../discovery/cards/back/4-2-david-defeats-goliath.webp",
      "reveal": "../discovery/cards/mystery/4-2-david-defeats-goliath.webp",
      "locked14": false,
      "opener": "When tall King Saul freezes in fear, Yahweh sends young David to strike down Goliath.",
      "paragraphs": [
        "In the Valley of Elah, the Philistine armies send out Goliath of Gath — a towering warrior giant clad in bronze armour who mocks Yahweh and challenges Israel to single combat. King Saul, Israel's own tall champion, trembles in his tent along with his whole army. Into that silence steps young David, a shepherd boy armed only with a sling, five smooth stones, and fierce trust in the living God.",
        "Running straight at the giant, David declares that the battle belongs to Yahweh, sinks a stone into Goliath's forehead, and cuts off the giant's head — [crushing the giant ⓘ] in a clear echo of Eden's promise to crush the serpent. Yahweh never needed a violent giant to save his people; he raises up a humble shepherd whose heart trusts him completely. What kind of kingdom will Yahweh build through this unlikely young hero?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "4-2-crushing-the-giant"
      ]
    },
    {
      "id": "4-3",
      "slotNum": 24,
      "revealNum": 2,
      "period": 4,
      "number": 3,
      "title": "God's Promise to King David",
      "verse": "2 Samuel 7",
      "front": "../discovery/cards/front/4-3-gods-promise-to-king-david.webp",
      "back": "../discovery/cards/back/4-3-gods-promise-to-king-david.webp",
      "reveal": "../discovery/cards/mystery/4-3-gods-promise-to-king-david.webp",
      "locked14": true,
      "opener": "Yahweh promises King David an everlasting kingdom through a chosen descendant.",
      "paragraphs": [
        "David is king over Israel, Yahweh's own people, and Yahweh makes him a staggering promise: not just a good reign for a single lifetime, but a kingdom that will never end. He pledges to raise up a chosen descendant from David's own family line who will rule on his throne forever and be called the [Son of God ⓘ].",
        "Right back in Eden, Yahweh made humanity to represent him and spread his good kingdom across the earth. Now he promises to bring that everlasting rule through one royal family — David's. Yet no ordinary human king lives forever."
      ],
      "closingBeat": "Who from David's line could possibly sit on his throne and rule without end?",
      "popoverIds": [
        "4-3-son-of-god"
      ]
    },
    {
      "id": "4-4",
      "slotNum": 25,
      "revealNum": 4,
      "period": 4,
      "number": 4,
      "title": "King Solomon Builds the Temple",
      "verse": "1 Kings 5–8",
      "front": "../discovery/cards/front/4-4-king-solomon-builds-the-temple.webp",
      "back": "../discovery/cards/back/4-4-king-solomon-builds-the-temple.webp",
      "reveal": "../discovery/cards/mystery/4-4-king-solomon-builds-the-temple.webp",
      "locked14": true,
      "opener": "King Solomon builds a permanent house where Yahweh's own presence comes to live among his people.",
      "paragraphs": [
        "King David's son Solomon carries out his father's dream, giving Israel a grand, permanent [Temple ⓘ] in Jerusalem. Inside, the walls are carved with garden imagery — palm trees, flowers, and guardian cherubim — echoing the mountain garden of Eden. When the priests dedicate the building, Yahweh's glorious cloud fills the house so thickly that nobody can even stand inside.",
        "Eden was the mountain garden where heaven and earth met as Yahweh designed. Now, in the heart of Jerusalem, Yahweh's own presence has come to dwell right in the middle of his people."
      ],
      "closingBeat": "Yet a stone house still depends on the faithfulness of the kings and people who worship there.",
      "popoverIds": [
        "4-4-temple"
      ]
    },
    {
      "id": "4-5",
      "slotNum": 26,
      "revealNum": 18,
      "period": 4,
      "number": 5,
      "title": "The Kingdom Splits in Two",
      "verse": "1 Kings 11–12",
      "front": "../discovery/cards/front/4-5-the-kingdom-splits-in-two.webp",
      "back": "../discovery/cards/back/4-5-the-kingdom-splits-in-two.webp",
      "reveal": "../discovery/cards/mystery/4-5-the-kingdom-splits-in-two.webp",
      "locked14": false,
      "opener": "Solomon's idolatry tears Israel in half — a rebellious north and David's line in the south.",
      "paragraphs": [
        "Even wise King Solomon, the man who built Yahweh's glorious Temple, lets his heart drift away in his later years. Drawn into worshipping the rival gods of his foreign wives, he breaks faith with Yahweh, who blessed him. In response, Yahweh tears the united kingdom in two: ten northern tribes break away as Israel under rebel kings, while only the southern kingdom of Judah remains under David's family line.",
        "Yahweh's judgement is real, yet his mercy still holds fast. Even amid Solomon's failure, Yahweh keeps a lamp burning in Jerusalem because of the everlasting promise he made to King David. Now divided into two rival nations with competing altars, Israel and Judah both stand on dangerous ground."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "4-6",
      "slotNum": 27,
      "revealNum": 28,
      "period": 4,
      "number": 6,
      "title": "Jonah Sent to Nineveh",
      "verse": "Jonah 1–4",
      "front": "../discovery/cards/front/4-6-jonah-sent-to-nineveh.webp",
      "back": "../discovery/cards/back/4-6-jonah-sent-to-nineveh.webp",
      "reveal": "../discovery/cards/mystery/4-6-jonah-sent-to-nineveh.webp",
      "locked14": false,
      "opener": "Yahweh sends reluctant Jonah to preach to Israel's brutal enemy Assyria — and spares them when they repent.",
      "paragraphs": [
        "Yahweh gives the prophet Jonah an unthinkable assignment: travel to Nineveh, the capital of Israel's cruel enemy Assyria, and announce Yahweh's coming judgement. Jonah runs the opposite way, gets swallowed by a great fish, and only goes to Nineveh after Yahweh rescues him — still hoping the city will be wiped out. To Jonah's horror, the entire city from the king down humbles itself and repents, and Yahweh shows them mercy.",
        "Jonah is furious — he knew all along that Yahweh is gracious and compassionate, and he would rather die than watch Israel's enemies be forgiven. Yet the book of Jonah exposes the heartbeat of Yahweh's promise to Abraham: Yahweh cares about Gentile cities too, even Israel's fiercest foes. Will Israel ever share Yahweh's wide-hearted mercy for the nations?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "4-7",
      "slotNum": 28,
      "revealNum": 21,
      "period": 4,
      "number": 7,
      "title": "Israel Exiled by Assyria",
      "verse": "2 Kings 17",
      "front": "../discovery/cards/front/4-7-israel-exiled-by-assyria.webp",
      "back": "../discovery/cards/back/4-7-israel-exiled-by-assyria.webp",
      "reveal": "../discovery/cards/mystery/4-7-israel-exiled-by-assyria.webp",
      "locked14": false,
      "opener": "Northern Israel refuses to turn back to Yahweh, and Assyria conquers and scatters them.",
      "paragraphs": [
        "Generation after generation, the kings of northern Israel lead their people further away from Yahweh — setting up rival golden calves, bowing to foreign gods, and ignoring every prophet Yahweh sends to warn them. At last, Yahweh's patience reaches its limit and he lets the brutal empire of Assyria sweep in and conquer the north. Most of the Israelites are deported, and foreign peoples are resettled in their towns, blending into the mixed group later known as the [Samaritans ⓘ].",
        "The northern kingdom is carried off into exile, leaving only tiny Judah in the south standing as a warning. Rebellion always leads back down the same tragic road — away from Yahweh's presence and out of the promised land. Judah, the sister kingdom left standing in the south, has just been given a stark warning of its own."
      ],
      "closingBeat": null,
      "popoverIds": [
        "4-7-samaritans"
      ]
    },
    {
      "id": "5-1",
      "slotNum": 29,
      "revealNum": 25,
      "period": 5,
      "number": 1,
      "title": "Babylon Exiles Judah's Elites",
      "verse": "2 Kings 24",
      "front": "../discovery/cards/front/5-1-babylon-exiles-judahs-elites.webp",
      "back": "../discovery/cards/back/5-1-babylon-exiles-judahs-elites.webp",
      "reveal": "../discovery/cards/mystery/5-1-babylon-exiles-judahs-elites.webp",
      "locked14": false,
      "opener": "Babylon conquers unfaithful Judah and carries away its royal, wealthy, and skilled citizens.",
      "paragraphs": [
        "Despite watching northern Israel fall to Assyria, the southern kingdom of Judah follows the very same path of unfaithfulness to Yahweh. Warnings from prophets like Jeremiah go unheeded, and the rising superpower of Babylon marches to Jerusalem's gates. King Nebuchadnezzar captures the city, strips the Temple of its treasures, installs a puppet king on David's throne, and marches Judah's royal family, craftsmen, and leading citizens off into Babylonian exile.",
        "Among those young captives carried east to Babylon are faithful youths like Daniel and his friends, torn from their homeland yet still clinging to Yahweh. Jerusalem still stands for now, but its independence is gone and its worst crisis lies just ahead. Now Yahweh's people must learn to stay loyal to him while living as captives in a foreign empire."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "5-2",
      "slotNum": 30,
      "revealNum": 7,
      "period": 5,
      "number": 2,
      "title": "The Walls and Temple Destroyed",
      "verse": "2 Kings 25",
      "front": "../discovery/cards/front/5-2-the-walls-and-temple-destroyed.webp",
      "back": "../discovery/cards/back/5-2-the-walls-and-temple-destroyed.webp",
      "reveal": "../discovery/cards/mystery/5-2-the-walls-and-temple-destroyed.webp",
      "locked14": true,
      "opener": "Babylon burns Jerusalem's Temple, tears down its walls, and drives Judah into exile.",
      "paragraphs": [
        "After years of turning away from Yahweh and defying Babylon, the disaster Israel's prophets warned about finally strikes. King Nebuchadnezzar's army besieges Jerusalem, starves the city, and breaks through its defences. Solomon's magnificent Temple is looted and burned to the ground, the city walls are smashed flat, and the surviving people are marched off into [exile ⓘ] in Babylon.",
        "It feels like Eden's heartbreak happening all over again. Just as Adam and Eve were sent out of the garden when they rejected Yahweh's rule, Judah is now cast out of the promised land with no king on David's throne and no Temple standing in Jerusalem."
      ],
      "closingBeat": "Has Israel's rebellion finally killed off Yahweh's promises to David and the world?",
      "popoverIds": [
        "5-2-exile"
      ]
    },
    {
      "id": "5-3",
      "slotNum": 31,
      "revealNum": 27,
      "period": 5,
      "number": 3,
      "title": "The Golden Statue and Fiery Furnace",
      "verse": "Daniel 3",
      "front": "../discovery/cards/front/5-3-the-golden-statue-and-fiery-furnace.webp",
      "back": "../discovery/cards/back/5-3-the-golden-statue-and-fiery-furnace.webp",
      "reveal": "../discovery/cards/mystery/5-3-the-golden-statue-and-fiery-furnace.webp",
      "locked14": false,
      "opener": "Three Jewish exiles refuse to bow to Babylon's golden statue — and a fourth figure saves them in the flames.",
      "paragraphs": [
        "On the plain of Babylon, King Nebuchadnezzar erects a towering golden statue made in his own image and commands every nation in his empire to bow down when the music plays. Three of Daniel's friends — Shadrach, Meshach, and Abednego — refuse to worship any image other than Yahweh, knowing it means instant death. Furious, the king heats a furnace seven times hotter and hurls them bound into the roaring flames.",
        "Then Nebuchadnezzar leaps up in shock: not three, but four men are walking unharmed inside the fire, and the fourth looks like a [son of the gods ⓘ]. Just as Israel failed before a golden calf at Sinai, these three exiles stand firm before a golden statue in Babylon — and Yahweh sends his messenger into the fire to rescue them. If Yahweh can keep his people safe inside Babylon's furnace, what empire on earth can ever extinguish his kingdom?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "5-3-son-of-the-gods"
      ]
    },
    {
      "id": "5-4",
      "slotNum": 32,
      "revealNum": 41,
      "period": 5,
      "number": 4,
      "title": "Daniel in the Lions' Den",
      "verse": "Daniel 6",
      "front": "../discovery/cards/front/5-4-daniel-in-the-lions-den.webp",
      "back": "../discovery/cards/back/5-4-daniel-in-the-lions-den.webp",
      "reveal": "../discovery/cards/mystery/5-4-daniel-in-the-lions-den.webp",
      "locked14": false,
      "opener": "Jealous rivals trap Daniel in a lions' den, and Yahweh shuts the lions' mouths to vindicate him.",
      "paragraphs": [
        "Even after Persia conquers Babylon, faithful Daniel rises so high through his integrity that King Darius plans to put him in charge of the entire province. Consumed by jealousy, rival Persian officials cannot find a single flaw in Daniel's work — so they trick Darius into signing a law banning prayer to anyone except the king for thirty days. Knowing the penalty, Daniel calmly opens his windows towards Jerusalem and prays to Yahweh as he always has.",
        "Trapped by his own decree, grieving Darius has Daniel lowered into a pit of hungry lions. Yet at dawn, Daniel calls out unharmed: Yahweh sent his angel to shut the lions' mouths and prove his servant innocent. Even under foreign empires, Yahweh vindicates those who stay faithful to him — turning a death trap into a witness before the whole Persian kingdom."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "5-5",
      "slotNum": 33,
      "revealNum": 12,
      "period": 5,
      "number": 5,
      "title": "Cyrus Decrees the Jews Can Return",
      "verse": "Ezra 1–4",
      "front": "../discovery/cards/front/5-5-cyrus-decrees-the-jews-can-return.webp",
      "back": "../discovery/cards/back/5-5-cyrus-decrees-the-jews-can-return.webp",
      "reveal": "../discovery/cards/mystery/5-5-cyrus-decrees-the-jews-can-return.webp",
      "locked14": true,
      "opener": "Yahweh uses a Gentile Persian king to conquer Babylon and send the Jewish exiles home.",
      "paragraphs": [
        "For decades, the Jewish exiles have lived far from Jerusalem under Babylon's thumb, wondering if their story is finished. Then, almost overnight, Babylon falls — and Cyrus, the Gentile king of Persia, issues a decree. Chosen and stirred by Yahweh himself as an unexpected [Gentile deliverer ⓘ], Cyrus frees the Jews to return to their homeland, and a first wave of exiles journeys back to Jerusalem to start rebuilding the Temple.",
        "Even when Israel's own kings failed and the Temple lay in ashes, Yahweh never lost control of the nations or forgot his promises. He can move the heart of the mightiest foreign emperor on earth to bring his people home."
      ],
      "closingBeat": "Returning to a ruined city is only the first step — rebuilding a broken people will take far more than a foreign king's decree.",
      "popoverIds": [
        "5-5-gentile-deliverer"
      ]
    },
    {
      "id": "5-6",
      "slotNum": 34,
      "revealNum": 45,
      "period": 5,
      "number": 6,
      "title": "Zerubbabel Rebuilds the Temple",
      "verse": "Ezra 5–6",
      "front": "../discovery/cards/front/5-6-zerubbabel-rebuilds-the-temple.webp",
      "back": "../discovery/cards/back/5-6-zerubbabel-rebuilds-the-temple.webp",
      "reveal": "../discovery/cards/mystery/5-6-zerubbabel-rebuilds-the-temple.webp",
      "locked14": false,
      "opener": "Persian King Darius backs Zerubbabel and the returning Jews, paying for Jerusalem's Temple to be finished.",
      "paragraphs": [
        "Back in Jerusalem, the returned exiles led by Zerubbabel — a descendant of King David — run straight into fierce local opposition that stalls the rebuilding of Yahweh's Temple for years. Encouraged by prophets, they pick up their tools again, and hostile Persian officials write to King Darius the Great trying to shut the project down. Instead, Darius searches the royal archives, discovers Cyrus's original decree, and issues a counter-order of his own.",
        "Darius commands the local officials not only to stand back, but to fund the entire Temple project out of the Persian royal treasury and supply everything needed for worship. Four years later, the rebuilt Temple is dedicated with joy. Even when hostile powers try to block Yahweh's work, he turns emperors into his financiers — yet the people still wait for the day Yahweh's own glory will truly return."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "5-7",
      "slotNum": 35,
      "revealNum": 47,
      "period": 5,
      "number": 7,
      "title": "Esther Becomes Queen",
      "verse": "Esther 1–8",
      "front": "../discovery/cards/front/5-7-esther-becomes-queen.webp",
      "back": "../discovery/cards/back/5-7-esther-becomes-queen.webp",
      "reveal": "../discovery/cards/mystery/5-7-esther-becomes-queen.webp",
      "locked14": false,
      "opener": "Queen Esther risks her life before Persia's king to rescue the scattered Jewish exiles from annihilation.",
      "paragraphs": [
        "Not every Jewish exile returned to Jerusalem — thousands remain scattered across the vast Persian empire, living quietly under foreign rule. When a young Jewish orphan named Esther becomes queen to King Xerxes, a wicked court official named Haman plots to wipe out every Jew in the empire on a single day. Urged by her cousin Mordecai that she may have reached the palace \"for such a time as this\", Esther steps uninvited before the king at the risk of her own life.",
        "With courage and wisdom, Esther exposes Haman's plot, turns the deadly decree upside down, and saves Yahweh's people from total destruction. Surprisingly, God's name is never even spoken aloud in the book of Esther — yet his hidden faithfulness quietly guards his covenant family from extinction. Even in exile, when Yahweh seems silent, he never lets his promises fail."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "5-8",
      "slotNum": 36,
      "revealNum": 49,
      "period": 5,
      "number": 8,
      "title": "Nehemiah Rebuilds the Walls",
      "verse": "Nehemiah 1–6",
      "front": "../discovery/cards/front/5-8-nehemiah-rebuilds-the-walls.webp",
      "back": "../discovery/cards/back/5-8-nehemiah-rebuilds-the-walls.webp",
      "reveal": "../discovery/cards/mystery/5-8-nehemiah-rebuilds-the-walls.webp",
      "locked14": false,
      "opener": "Persian King Artaxerxes sends Nehemiah home to Jerusalem, where the broken city walls rise again.",
      "paragraphs": [
        "Years after the Temple is rebuilt, heartbreaking news reaches Nehemiah, the Jewish cupbearer to King Artaxerxes of Persia: Jerusalem's city walls still lie in rubble and its gates are burned, leaving the people vulnerable and humiliated. After months of prayer, Nehemiah boldly asks the king for permission to return — and Artaxerxes not only agrees, but sends him with royal letters, timber, and authority as governor of Jerusalem.",
        "Rallying families to build side by side — trowel in one hand and weapon in the other against mocking enemies — Nehemiah oversees the rebuilding of the entire wall in just fifty-two days. Earthly Jerusalem stands secure once more, yet its stones and gates remain fragile shadows of a far greater city to come. What will it look like when Yahweh himself builds a city whose walls can never fall?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "6-1",
      "slotNum": 37,
      "revealNum": 6,
      "period": 6,
      "number": 1,
      "title": "Jesus Born in Bethlehem",
      "verse": "Mt 1–2, Lk 1–2",
      "front": "../discovery/cards/front/6-1-jesus-born-in-bethlehem.webp",
      "back": "../discovery/cards/back/6-1-jesus-born-in-bethlehem.webp",
      "reveal": "../discovery/cards/mystery/6-1-jesus-born-in-bethlehem.webp",
      "locked14": true,
      "opener": "The promised Son and eternal King arrives in Bethlehem — God himself dwelling with us.",
      "paragraphs": [
        "In the very town where King David once grew up, after generations of waiting, a baby is born into David's royal family line. He is the saving son promised back in Eden and the everlasting ruler promised to David — yet the angels call him [the Lord ⓘ], and the prophets call him [Immanuel ⓘ], meaning \"God with us\". Yahweh's own presence is no longer housed behind stone walls, but stepping into the world as a human being and God's perfect image.",
        "For generations, humanity failed to represent Yahweh faithfully, and even the grandest Temple could not heal the rift between heaven and earth. Now the true image of God has arrived in person, wrapped in strips of cloth and laid in a feeding trough."
      ],
      "closingBeat": "The rightful King of creation has arrived — and almost nobody notices.",
      "popoverIds": [
        "6-1-the-lord",
        "6-1-immanuel"
      ]
    },
    {
      "id": "6-2",
      "slotNum": 38,
      "revealNum": 37,
      "period": 6,
      "number": 2,
      "title": "Jesus Baptised by John",
      "verse": "Mt 3, Mk 1, Lk 3, Jn 1",
      "front": "../discovery/cards/front/6-2-jesus-baptised-by-john.webp",
      "back": "../discovery/cards/back/6-2-jesus-baptised-by-john.webp",
      "reveal": "../discovery/cards/mystery/6-2-jesus-baptised-by-john.webp",
      "locked14": false,
      "opener": "Jesus steps through the Jordan like a new Joshua — and heaven declares him Yahweh's beloved Son.",
      "paragraphs": [
        "Down at the Jordan River — the very river Joshua once led Israel across — crowds gather as John the Baptist calls people to turn back to Yahweh. Then Jesus himself steps down into the water to be baptised. As he comes up out of the Jordan, the heavens tear open, the Holy Spirit descends on him like a dove, and the Father's voice thunders from heaven confirming Jesus as his [beloved Son ⓘ].",
        "It is no coincidence that Jesus' name is the Hebrew name Joshua, meaning \"Yahweh saves\". Passing through the Jordan waters as a new and greater Joshua, Jesus is stepping onto the stage to reclaim Yahweh's kingdom — not against flesh-and-blood nations, but against the dark spiritual powers holding humanity captive. With heaven's royal seal upon him, how will Jesus launch his campaign?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "6-2-beloved-son"
      ]
    },
    {
      "id": "6-3",
      "slotNum": 39,
      "revealNum": 15,
      "period": 6,
      "number": 3,
      "title": "Jesus Tempted in the Wilderness",
      "verse": "Mt 4, Mk 1, Lk 4",
      "front": "../discovery/cards/front/6-3-jesus-tempted-in-the-wilderness.webp",
      "back": "../discovery/cards/back/6-3-jesus-tempted-in-the-wilderness.webp",
      "reveal": "../discovery/cards/mystery/6-3-jesus-tempted-in-the-wilderness.webp",
      "locked14": false,
      "opener": "For forty days in the wilderness, Jesus defeats the serpent where Adam and Israel failed.",
      "paragraphs": [
        "Led out into the barren desert for forty days without food, Jesus comes face to face with the ancient enemy — the serpent who tricked Adam and Eve in Eden. Three times the tempter tries to lure Jesus into doubting Yahweh's care, testing God's faithfulness, and grabbing the kingdoms of the world by bowing to a rival power. Each time, Jesus answers with Scripture and stays completely loyal to his Father.",
        "Every detail echoes Israel's own forty years in the wilderness — and Adam's test in the garden before that. Where humanity broke faith over forbidden fruit and Israel stumbled into idolatry, Jesus stands firm as the truly faithful Son and perfect human image of God. Having beaten the enemy in the desert, what will Jesus do when he walks back out to claim his kingdom?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "6-4",
      "slotNum": 40,
      "revealNum": 40,
      "period": 6,
      "number": 4,
      "title": "Jesus Chooses 12 Disciples",
      "verse": "Mt 10, Mk 3, Lk 6",
      "front": "../discovery/cards/front/6-4-jesus-chooses-12-disciples.webp",
      "back": "../discovery/cards/back/6-4-jesus-chooses-12-disciples.webp",
      "reveal": "../discovery/cards/mystery/6-4-jesus-chooses-12-disciples.webp",
      "locked14": false,
      "opener": "Like Joshua and Israel's twelve tribes, Jesus gathers twelve disciples to reclaim creation from darkness.",
      "paragraphs": [
        "Early in his ministry, Jesus climbs a mountain, prays through the night, and chooses twelve ordinary men — fishermen, a tax collector, a political rebel — to be his closest disciples. The number twelve is deliberate: just as Jacob fathered Israel's twelve tribes and Joshua led them into the promised land, Jesus is forming a renewed Israel around himself to carry Yahweh's kingdom back into the world.",
        "He sends them straight into confrontation with the powers of darkness — proclaiming that God's kingdom has arrived, healing broken bodies, and driving out evil spirits. This is the true conquest of the promised land: not killing enemies with swords, but setting captives free from sickness, sin, and spiritual oppression. As word spreads across Israel, how will the religious and political powers respond to this King?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "6-5",
      "slotNum": 41,
      "revealNum": 31,
      "period": 6,
      "number": 5,
      "title": "Jesus Enters Jerusalem (Palm Sunday)",
      "verse": "Mt 21, Mk 11, Lk 19, Jn 12",
      "front": "../discovery/cards/front/6-5-jesus-enters-jerusalem-palm-sunday.webp",
      "back": "../discovery/cards/back/6-5-jesus-enters-jerusalem-palm-sunday.webp",
      "reveal": "../discovery/cards/mystery/6-5-jesus-enters-jerusalem-palm-sunday.webp",
      "locked14": false,
      "opener": "Passover crowds wave palm branches and welcome Jesus into Jerusalem as the King of Israel.",
      "paragraphs": [
        "Jerusalem is bursting with pilgrims gathered for the Passover festival, buzzing with reports of Jesus' miracles — especially raising his friend Lazarus from the dead. As Jesus rides down the Mount of Olives into the city on a humble donkey, excited crowds spread their cloaks and palm branches along the road, shouting \"Hosanna! ('Save us!')\" and hailing him as the \"King of Israel\".",
        "Every echo of Israel's royal story converges in one moment: David's promised heir has arrived in David's city at Passover, entering not on a warhorse like a conquering emperor, but in humble peace. Yet the same crowds expecting a political rebel to throw out Rome have no idea what kind of victory their King has come to win."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "6-6",
      "slotNum": 42,
      "revealNum": 48,
      "period": 6,
      "number": 6,
      "title": "Jesus and Disciples' Last Supper",
      "verse": "Mt 26, Mk 14, Lk 22",
      "front": "../discovery/cards/front/6-6-jesus-and-disciples-last-supper.webp",
      "back": "../discovery/cards/back/6-6-jesus-and-disciples-last-supper.webp",
      "reveal": "../discovery/cards/mystery/6-6-jesus-and-disciples-last-supper.webp",
      "locked14": false,
      "opener": "At the Passover meal, Jesus gives his disciples bread and wine as his own body and blood.",
      "paragraphs": [
        "On the night before his arrest, Jesus gathers his twelve disciples in an upper room in Jerusalem to celebrate the ancient Passover meal — the feast remembering how a lamb's blood once sheltered Israel from judgement in Egypt. Only this time, Jesus reframes the whole meal around himself. Taking bread, he breaks it and says it is his body given for them; lifting the cup of wine, he declares it is his blood poured out for a new covenant.",
        "John the Baptist had already pointed to Jesus as the [Lamb of God ⓘ] who takes away the sin of the world. Now Jesus tells his friends plainly what tomorrow's cross means: he himself is the true Passover substitute, offering his own life so humanity can be freed from sin and death forever. Every time his followers share bread and wine, they remember the King who gave himself to rescue them."
      ],
      "closingBeat": null,
      "popoverIds": [
        "6-6-lamb-of-god"
      ]
    },
    {
      "id": "6-7",
      "slotNum": 43,
      "revealNum": 9,
      "period": 6,
      "number": 7,
      "title": "Jesus Crucifixion and Resurrection",
      "verse": "Mt 27+, Mk 15+, Lk 23+, Jn 19+",
      "front": "../discovery/cards/front/6-7-jesus-crucifixion-and-resurrection.webp",
      "back": "../discovery/cards/back/6-7-jesus-crucifixion-and-resurrection.webp",
      "reveal": "../discovery/cards/mystery/6-7-jesus-crucifixion-and-resurrection.webp",
      "locked14": true,
      "opener": "Humanity kills Yahweh's beloved Son — and Yahweh raises him from the dead to conquer darkness.",
      "paragraphs": [
        "In the ultimate act of human rebellion, religious leaders and Roman soldiers unite to nail Jesus to a cross. He dies as the promised Messiah (God's chosen King) and the [Suffering Servant ⓘ] — the innocent substitute bearing the full weight of sin, violence, and death in humanity's place. For three days it looks as though the serpent, the powers of darkness, and the grave have won for good.",
        "Then Sunday morning breaks everything open. Yahweh vindicates his Son and raises Jesus bodily from the dead, shattering the grip of death and disarming every rebel power. The saving son promised in Eden has struck the serpent's head, the true Passover lamb has shed his blood, and King David's eternal ruler is alive forever."
      ],
      "closingBeat": null,
      "popoverIds": [
        "6-7-suffering-servant"
      ]
    },
    {
      "id": "6-8",
      "slotNum": 44,
      "revealNum": 23,
      "period": 6,
      "number": 8,
      "title": "Jesus Great Commission and Ascension",
      "verse": "Matthew 28, Acts 1",
      "front": "../discovery/cards/front/6-8-jesus-great-commission-and-ascension.webp",
      "back": "../discovery/cards/back/6-8-jesus-great-commission-and-ascension.webp",
      "reveal": "../discovery/cards/mystery/6-8-jesus-great-commission-and-ascension.webp",
      "locked14": false,
      "opener": "The risen Jesus claims all authority in heaven and earth and sends his disciples to every nation.",
      "paragraphs": [
        "Before returning to heaven, the risen Jesus gathers his followers on a mountain and gives them a mission that spans the whole globe. Having conquered the powers of darkness as the rescuing son promised to Adam and Eve, Jesus declares that all authority in heaven and on earth now belongs to him. He sends his disciples out to tell every nation that the rival powers are defeated and everyone is invited back into Yahweh's family.",
        "Everything that broke in Eden and fractured at Babel is now being turned inside out. Humanity's original calling to spread Yahweh's good kingdom across all creation is back on — not by military conquest, but by sharing the good news of the risen King. Yet how can a small band of ordinary disciples possibly carry this message to every nation on earth?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "7-1",
      "slotNum": 45,
      "revealNum": 24,
      "period": 7,
      "number": 1,
      "title": "Holy Spirit Given at Pentecost",
      "verse": "Acts 2",
      "front": "../discovery/cards/front/7-1-holy-spirit-given-at-pentecost.webp",
      "back": "../discovery/cards/back/7-1-holy-spirit-given-at-pentecost.webp",
      "reveal": "../discovery/cards/mystery/7-1-holy-spirit-given-at-pentecost.webp",
      "locked14": false,
      "opener": "Yahweh's Holy Spirit descends at Pentecost, reversing Babel and birthing the Church.",
      "paragraphs": [
        "Waiting in Jerusalem just as Jesus told them, the disciples are suddenly overwhelmed by a roaring wind and tongues of fire as Yahweh's own Holy Spirit fills them. Immediately they spill into the streets speaking in languages they have never learned. Crowds visiting from every corner of the empire are stunned to hear the good news of Jesus in their own mother tongues — [Babel reversed ⓘ] right before their eyes.",
        "At Babel, human pride split the world's languages and scattered the nations; at Pentecost, Yahweh's Spirit heals the divide and begins gathering people from every tribe back into his family. Better still, Yahweh's presence no longer lives only in a stone Temple — he now dwells inside his people themselves. As three thousand join the newborn Church in a single day, how will this growing harvest spread beyond Jerusalem?"
      ],
      "closingBeat": null,
      "popoverIds": [
        "7-1-babel-reversed"
      ]
    },
    {
      "id": "7-2",
      "slotNum": 46,
      "revealNum": 30,
      "period": 7,
      "number": 2,
      "title": "Stephen Stoned and Church Scattered",
      "verse": "Acts 6–8",
      "front": "../discovery/cards/front/7-2-stephen-stoned-and-church-scattered.webp",
      "back": "../discovery/cards/back/7-2-stephen-stoned-and-church-scattered.webp",
      "reveal": "../discovery/cards/mystery/7-2-stephen-stoned-and-church-scattered.webp",
      "locked14": false,
      "opener": "Persecution kills Stephen and scatters the Church — turning tragedy into the spread of the good news.",
      "paragraphs": [
        "In Jerusalem, a Spirit-filled Church helper named Stephen boldly retells Israel's whole story before the religious council, confronting them for resisting Yahweh's messengers and killing the Messiah. Enraged, the crowd drags Stephen outside the city and stones him to death while he prays for Yahweh to forgive his killers. A fierce wave of persecution breaks out straight away, forcing believers to flee Jerusalem in every direction.",
        "The enemies of Jesus expect violence to crush the young movement — yet the exact opposite happens. As the scattered believers travel across Judea, Samaria, and beyond, they carry the good news of Jesus everywhere they go, fulfilling his command to reach the nations. Yet among the furious men watching Stephen die stands a zealous young Pharisee — a strict religious teacher — named Saul. What will happen when he hunts the Church down?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "7-3",
      "slotNum": 47,
      "revealNum": 44,
      "period": 7,
      "number": 3,
      "title": "Jesus Converts Paul",
      "verse": "Acts 9",
      "front": "../discovery/cards/front/7-3-jesus-converts-paul.webp",
      "back": "../discovery/cards/back/7-3-jesus-converts-paul.webp",
      "reveal": "../discovery/cards/mystery/7-3-jesus-converts-paul.webp",
      "locked14": false,
      "opener": "The risen Jesus blinds Saul on the Damascus road and turns the Church's fiercest enemy into Paul the apostle.",
      "paragraphs": [
        "Burning with fury against the scattered followers of Jesus, Saul — the zealous Pharisee who approved of Stephen's stoning — sets out for Damascus to arrest Christians and drag them back in chains. Suddenly a blinding flash of light from heaven knocks him to the ground, and the voice of the risen Jesus speaks straight to him: \"Saul, Saul, why are you persecuting me?\"",
        "Led helpless and blind into Damascus, Saul waits in darkness until Yahweh sends a local disciple named Ananias to lay hands on him, heal his eyes, and baptise him. In one gracious stroke, the Church's most dangerous persecutor is transformed into Paul the apostle — the boldest missionary to carry the good news of Jesus across the Gentile world. If Jesus can turn his fiercest enemy into his ambassador, is anyone truly beyond Yahweh's reach?"
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "7-4",
      "slotNum": 48,
      "revealNum": 10,
      "period": 7,
      "number": 4,
      "title": "Cornelius the First Gentile Convert",
      "verse": "Acts 10–11",
      "front": "../discovery/cards/front/7-4-cornelius-the-first-gentile-convert.webp",
      "back": "../discovery/cards/back/7-4-cornelius-the-first-gentile-convert.webp",
      "reveal": "../discovery/cards/mystery/7-4-cornelius-the-first-gentile-convert.webp",
      "locked14": true,
      "opener": "Yahweh shows Peter that outsiders from every nation are welcome, and a Roman officer's household joins Jesus' family.",
      "paragraphs": [
        "Up on a rooftop in Joppa, the apostle Peter receives a startling vision: a sheet full of animals Israel's law called unclean, and a voice from heaven commanding him to eat. Yahweh makes the message unmistakable: the old dividing line between [clean and unclean ⓘ] is gone, because Gentile outsiders (people from nations outside Israel) are welcome in his family too. Straight away, Peter travels to the home of Cornelius, a Roman centurion, and shares the good news of Jesus.",
        "Before Peter has even finished speaking, God's own Spirit pours out on Cornelius and his whole household, welcoming the first Gentile household straight into Jesus' family. A Roman soldier — representing the very empire occupying Israel — is received as a brother at the table of Yahweh."
      ],
      "closingBeat": "If even a Roman officer can step straight into Yahweh's family, who could possibly be beyond his reach?",
      "popoverIds": [
        "7-4-clean-and-unclean"
      ]
    },
    {
      "id": "7-5",
      "slotNum": 49,
      "revealNum": 46,
      "period": 7,
      "number": 5,
      "title": "The Council of Jerusalem",
      "verse": "Acts 15",
      "front": "../discovery/cards/front/7-5-the-council-of-jerusalem.webp",
      "back": "../discovery/cards/back/7-5-the-council-of-jerusalem.webp",
      "reveal": "../discovery/cards/mystery/7-5-the-council-of-jerusalem.webp",
      "locked14": false,
      "opener": "Guided by the Holy Spirit, the apostles confirm that Gentiles belong in Yahweh's family without becoming Jews first.",
      "paragraphs": [
        "As Paul and Barnabas bring wave after wave of Gentiles to faith in Jesus, a heated dispute erupts inside the early Church: must non-Jewish believers be circumcised (the physical sign of belonging to Israel) and keep the full Law of Moses in order to be saved? The apostles and Church elders gather in Jerusalem to weigh the Scriptures and listen to what Yahweh has been doing through Peter, Paul, and Barnabas.",
        "Led by the Holy Spirit, the council reaches a historic decision: Yahweh has already poured out his Spirit on Gentiles and cleansed their hearts by faith, proving they are [one family in Christ ⓘ] without having to become Jews first. The promise made to Abraham — that all families of the earth would be blessed — is now wide open in full view. United as Jew and Gentile together, the Church is truly ready to carry Jesus' kingdom to the ends of the earth."
      ],
      "closingBeat": null,
      "popoverIds": [
        "7-5-one-family-in-christ"
      ]
    },
    {
      "id": "7-6",
      "slotNum": 50,
      "revealNum": 50,
      "period": 7,
      "number": 6,
      "title": "Jesus Visits John on Patmos",
      "verse": "Revelation 1, 22",
      "front": "../discovery/cards/front/7-6-jesus-visits-john-on-patmos.webp",
      "back": "../discovery/cards/back/7-6-jesus-visits-john-on-patmos.webp",
      "reveal": "../discovery/cards/mystery/7-6-jesus-visits-john-on-patmos.webp",
      "locked14": false,
      "opener": "The risen Jesus appears to exiled John on Patmos, revealing visions of victory and hope to the churches.",
      "paragraphs": [
        "Many years later, the apostle John — one of Jesus' original twelve — sits exiled on the rocky island of Patmos for faithfully proclaiming Jesus as Lord. On the Lord's Day, the heavens open and the glorified, risen Jesus appears to him in blazing majesty, holding the keys of Death and Hades, the realm of the dead, in his hand. Jesus commissions John to write the book of Revelation to seven real, struggling churches across Asia Minor.",
        "Through vivid, Scripture-soaked visions, Jesus pulls back the curtain on history: the kingdoms of this world and the ancient serpent may rage for a season, yet the slain Lamb already sits on the throne and his victory is completely certain. John's letter lifts weary believers' eyes towards the horizon — straight towards the day when every promise of Yahweh comes home."
      ],
      "closingBeat": null,
      "popoverIds": []
    },
    {
      "id": "7-7",
      "slotNum": 51,
      "revealNum": 13,
      "period": 7,
      "number": 7,
      "title": "Jesus' Return and the Resurrection",
      "verse": "Matt 24, Dan 12, Rev 21",
      "front": "../discovery/cards/front/7-7-jesus-return-and-the-resurrection.webp",
      "back": "../discovery/cards/back/7-7-jesus-return-and-the-resurrection.webp",
      "reveal": "../discovery/cards/mystery/7-7-jesus-return-and-the-resurrection.webp",
      "locked14": true,
      "opener": "Jesus returns from heaven, raises the dead, and brings final justice and everlasting life.",
      "paragraphs": [
        "The long wait finally ends as Jesus returns to earth from heaven in power and glory. At his word, [the resurrection of the dead ⓘ] takes place — every person who has ever lived is raised to stand before the true King. Jesus judges the world with complete fairness: Yahweh's redeemed family graciously receive everlasting life, while those who clung to rebellion are justly cast into the lake of fire.",
        "Right from Eden, Yahweh promised that evil, death, and the serpent would not have the final word over his good creation. Now every wrong is put right, every enemy is defeated forever, and death itself is finally swept away."
      ],
      "closingBeat": "With judgement complete and Yahweh's family raised to new life, what kind of home awaits them next?",
      "popoverIds": [
        "7-7-the-resurrection-of-the-dead"
      ]
    },
    {
      "id": "7-8",
      "slotNum": 52,
      "revealNum": 52,
      "period": 7,
      "number": 8,
      "title": "The New Jerusalem",
      "verse": "Revelation 21–22",
      "front": "../discovery/cards/front/7-8-the-new-jerusalem.webp",
      "back": "../discovery/cards/back/7-8-the-new-jerusalem.webp",
      "reveal": "../discovery/cards/mystery/7-8-the-new-jerusalem.webp",
      "locked14": false,
      "opener": "Heaven and earth reunite forever as Yahweh's redeemed family lives as his image and rules with him in the New Jerusalem.",
      "paragraphs": [
        "The whole story of the Bible arrives home in glory: heaven and earth are reunited at last, never to be torn apart again. Descending from heaven is the [New Jerusalem ⓘ] — not merely a gleaming city, but Yahweh's redeemed, resurrected family from every tribe and tongue, clothed in glory as the place where God dwells forever. Inside flows the river of the water of life beside the tree of life, healing the nations and wiping every tear from every eye.",
        "Eden is not merely restored; it has grown into a garden-city filling a renewed creation, with no serpent, no exile, no Temple walls, and no death ever again. Yahweh, his spiritual family, and his human children live face to face in the same space, bearing his image and spreading his good kingdom throughout all creation forever. The chronicle of rebellion is over — the eternal kingdom has begun."
      ],
      "closingBeat": null,
      "popoverIds": [
        "7-8-new-jerusalem"
      ]
    }
  ],
  "POPOVERS": [
    {
      "id": "1-1-adopted-family",
      "cardId": "1-1",
      "revealNum": 51,
      "label": "adopted family",
      "threadId": "son-of-god",
      "threadName": "Son of God",
      "layer": 3,
      "totalLayers": 3,
      "body": "The story of the \"Son of God\" reaches its climax right before Genesis 1. Because Jesus is Yahweh's faithful, eternal Son, everyone who trusts him is adopted into that same family — restored to bear God's image and share his loving rule forever.",
      "quotes": [
        {
          "text": "\"just as he chose us in him before the foundation of the world, that we should be holy and blameless before him in love, having predestined us to adoption through Jesus Christ to himself according to the good pleasure of his will\"",
          "ref": "Ephesians 1:4–5 (LEB)"
        }
      ]
    },
    {
      "id": "1-2-yahweh",
      "cardId": "1-2",
      "revealNum": 1,
      "label": "Yahweh",
      "threadId": "god-s-name",
      "threadName": "God's Name",
      "layer": 1,
      "totalLayers": 3,
      "body": "Yahweh is God's personal name in the Bible. Most English translations hide it behind small-caps \"the Lᴏʀᴅ\" out of ancient Jewish reverence for speaking the name aloud, so we use Yahweh to keep his personal name clear.",
      "quotes": [
        {
          "text": "\"So you must say to the Israelites, ‘Yahweh, the God of your ancestors, the God of Abraham, the God of Isaac, and the God of Jacob, has sent me to you. This is my name forever, and this is my remembrance from generation to generation.’\"",
          "ref": "Exodus 3:15 (LEB)"
        }
      ]
    },
    {
      "id": "1-2-god-s-mountain",
      "cardId": "1-2",
      "revealNum": 1,
      "label": "God's mountain",
      "threadId": "god-s-dwelling-temple",
      "threadName": "God's Dwelling / Temple",
      "layer": 1,
      "totalLayers": 5,
      "body": "In Genesis, a river flows down out of Eden to water the world, and the prophet Ezekiel later remembers Eden as sitting right on God's holy mountain — the high meeting place where heaven and earth touch.",
      "quotes": [
        {
          "text": "\"Now a river flowed out from Eden that watered the garden, and from there it diverged and became four branches.\"",
          "ref": "Genesis 2:10 (LEB)"
        },
        {
          "text": "\"Eden, the garden of God… on God’s holy mountain\"",
          "ref": "Ezekiel 28:13–14 (LEB)"
        }
      ]
    },
    {
      "id": "1-3-crushing-the-serpent",
      "cardId": "1-3",
      "revealNum": 5,
      "label": "crushing the serpent",
      "threadId": "substitute-lamb",
      "threadName": "Substitute / Lamb",
      "layer": 2,
      "totalLayers": 5,
      "body": "Right at the moment humanity falls, Yahweh plants the very first promise of rescue in the whole Bible. The coming offspring will strike a mortal blow to the serpent's head, though not without being wounded himself in the struggle — taking the serpent's strike in humanity's place, so that rescuing us costs him his own wound.",
      "quotes": [
        {
          "text": "\"And I will put hostility between you and between the woman, and between your offspring and between her offspring; he will strike you on the head, and you will strike him on the heel.\"",
          "ref": "Genesis 3:15 (LEB)"
        }
      ]
    },
    {
      "id": "1-4-nephilim",
      "cardId": "1-4",
      "revealNum": 17,
      "label": "Nephilim",
      "threadId": "spiritual-rebellion-giants",
      "threadName": "Spiritual Rebellion & Giants",
      "layer": 1,
      "totalLayers": 4,
      "body": "In Genesis 6, \"the sons of God\" refers to members of Yahweh's heavenly council who abandoned their proper role. Their giant warrior offspring, the Nephilim, become the Bible's enduring picture of violent, proud power that opposes Yahweh's good rule.",
      "quotes": [
        {
          "text": "\"The Nephilim were upon the earth in those days, and also afterward, when the sons of God went into the daughters of humankind, and they bore children to them.\"",
          "ref": "Genesis 6:4 (LEB)"
        }
      ]
    },
    {
      "id": "1-6-spiritual-rulers",
      "cardId": "1-6",
      "revealNum": 22,
      "label": "spiritual rulers",
      "threadId": "spiritual-rebellion-giants",
      "threadName": "Spiritual Rebellion & Giants",
      "layer": 2,
      "totalLayers": 4,
      "body": "Deuteronomy looks back on Babel and reveals something startling: when Yahweh scattered the nations, he allotted the \"host of heaven\" — created spiritual beings — to the peoples, while keeping Israel as his own special portion. Much of the Bible's story is about Yahweh reclaiming those nations from corrupt spiritual rulers.",
      "quotes": [
        {
          "text": "\"all the host of the heaven… things that Yahweh your God has allotted to all of the peoples under all of the heaven.\"",
          "ref": "Deuteronomy 4:19 (LEB)"
        },
        {
          "text": "\"For Yahweh’s portion was his people, Jacob the share of his inheritance.\"",
          "ref": "Deuteronomy 32:9 (LEB)"
        }
      ]
    },
    {
      "id": "1-7-blessing-for-all-nations",
      "cardId": "1-7",
      "revealNum": 11,
      "label": "blessing for all nations",
      "threadId": "blessing-to-all-nations",
      "threadName": "Blessing to All Nations",
      "layer": 3,
      "totalLayers": 5,
      "body": "Yahweh never chose Abraham's family so the rest of the world would be left out — he chose one family to become his rescue channel for every family on earth. This promise to Abram (later renamed Abraham) is the backbone of the entire Bible's mission to the nations.",
      "quotes": [
        {
          "text": "\"And I will make you a great nation, and I will bless you, and I will make your name great. And you will be a blessing… And all families of the earth will be blessed in you.\"",
          "ref": "Genesis 12:2–3 (LEB)"
        }
      ]
    },
    {
      "id": "1-8-yahweh-provides",
      "cardId": "1-8",
      "revealNum": 35,
      "label": "Yahweh provides",
      "threadId": "substitute-lamb",
      "threadName": "Substitute / Lamb",
      "layer": 4,
      "totalLayers": 5,
      "body": "On Mount Moriah — the very region where Solomon's Temple would later stand — Abraham declares that God himself will provide the offering. The ram dying in Isaac's place deepens the Bible's story of a life spared through a divinely provided substitute.",
      "quotes": [
        {
          "text": "\"And Abraham said, ‘God will provide the lamb for a burnt offering, my son.’ … And behold, a ram was caught in the thicket by his horns. And Abraham went and took the ram, and offered it as a burnt offering in place of his son.\"",
          "ref": "Genesis 22:8, 13 (LEB)"
        }
      ]
    },
    {
      "id": "2-1-passover-lamb",
      "cardId": "2-1",
      "revealNum": 3,
      "label": "Passover lamb",
      "threadId": "substitute-lamb",
      "threadName": "Substitute / Lamb",
      "layer": 1,
      "totalLayers": 5,
      "body": "Long before the New Testament, Israel's rescue from Egypt turned on a spotless lamb whose blood marked the doorway so judgement passed over the home. Every year afterwards, Israel retold the story around a Passover meal, remembering that life had been spared through a substitute.",
      "quotes": [
        {
          "text": "\"And the blood will be a sign for you on the houses where you are, and I will see the blood, and I will pass over you, and there will not be a destructive plague among you when I strike the land of Egypt.\"",
          "ref": "Exodus 12:13 (LEB)"
        }
      ]
    },
    {
      "id": "2-3-i-am-yahweh-your-god",
      "cardId": "2-3",
      "revealNum": 14,
      "label": "I am Yahweh, your God",
      "threadId": "god-s-name",
      "threadName": "God's Name",
      "layer": 3,
      "totalLayers": 3,
      "body": "Right at the start of the Ten Commandments, God introduces himself by his personal name — not as a distant rule-maker, but as Yahweh, the rescuer who broke Israel's chains before ever asking for their loyalty.",
      "quotes": [
        {
          "text": "\"I am Yahweh, your God, who brought you out from the land of Egypt, from the house of slaves.\"",
          "ref": "Exodus 20:2 (LEB)"
        }
      ]
    },
    {
      "id": "2-3-covenant",
      "cardId": "2-3",
      "revealNum": 14,
      "label": "covenant",
      "threadId": "covenant-exile",
      "threadName": "Covenant & Exile",
      "layer": 3,
      "totalLayers": 4,
      "body": "A biblical covenant is a solemn, binding partnership sealed with promises — more like a marriage than a business contract. At Sinai, Yahweh invites Israel to represent him to the whole world as his royal priests, yet Israel's unfaithfulness shows how desperately they need a deeper rescue.",
      "quotes": [
        {
          "text": "\"And now if you will carefully listen to my voice and keep my covenant, you will be a treasured possession for me out of all the peoples, for all the earth is mine, but you, you will belong to me as a kingdom of priests and a holy nation.\"",
          "ref": "Exodus 19:5–6 (LEB)"
        }
      ]
    },
    {
      "id": "2-4-tabernacle",
      "cardId": "2-4",
      "revealNum": 29,
      "label": "Tabernacle",
      "threadId": "god-s-dwelling-temple",
      "threadName": "God's Dwelling / Temple",
      "layer": 4,
      "totalLayers": 5,
      "body": "Before Solomon ever built a stone Temple, the Tabernacle was Yahweh's portable dwelling — a tent decorated with cherubim and golden lampstand branches echoing Eden's garden. It meant Yahweh did not stay distant on Mount Sinai; he travelled right in the centre of Israel's camp.",
      "quotes": [
        {
          "text": "\"And the cloud covered the tent of assembly, and the glory of Yahweh filled the tabernacle.\"",
          "ref": "Exodus 40:34 (LEB)"
        }
      ]
    },
    {
      "id": "2-5-giants-in-the-land",
      "cardId": "2-5",
      "revealNum": 33,
      "label": "giants in the land",
      "threadId": "spiritual-rebellion-giants",
      "threadName": "Spiritual Rebellion & Giants",
      "layer": 3,
      "totalLayers": 4,
      "body": "When the ten spies mention the Nephilim in Canaan, they deliberately tie Israel's fear back to the rebellious warrior giants of Genesis 6. Israel measures the giants against their own size instead of against Yahweh — forgetting how small every rival power is beside their Creator.",
      "quotes": [
        {
          "text": "\"There we saw the Nephilim (the descendants of Anak came from the Nephilim), and we were like grasshoppers in our own sight, and so we were in their eyes.\"",
          "ref": "Numbers 13:33 (LEB)"
        }
      ]
    },
    {
      "id": "3-4-kinsman-redeemer",
      "cardId": "3-4",
      "revealNum": 8,
      "label": "kinsman-redeemer",
      "threadId": "blessing-to-all-nations",
      "threadName": "Blessing to All Nations",
      "layer": 1,
      "totalLayers": 5,
      "body": "Under Israel's law, a close relative — a kinsman-redeemer — could pay the price to rescue a family member from poverty or loss. Boaz goes further, extending that costly love to a woman from outside Israel, showing that Yahweh's family has always had room for outsiders who trust him.",
      "quotes": [
        {
          "text": "\"Blessed be Yahweh who today did not leave you without a redeemer! … He shall be for you a restorer of life and a sustainer in your old age, for your daughter-in-law who loves you, who is better for you than seven sons, has borne him.\"",
          "ref": "Ruth 4:14–15 (LEB)"
        }
      ]
    },
    {
      "id": "4-2-crushing-the-giant",
      "cardId": "4-2",
      "revealNum": 42,
      "label": "crushing the giant",
      "threadId": "spiritual-rebellion-giants",
      "threadName": "Spiritual Rebellion & Giants",
      "layer": 4,
      "totalLayers": 4,
      "body": "Goliath hails from Gath — one of the last cities where descendants of the Nephilim giants survived (Joshua 11:22). When David strikes the giant's head and takes it off, he echoes Genesis 3:15, showing that Yahweh's true king defeats proud evil through faith rather than brute size.",
      "quotes": [
        {
          "text": "\"This day Yahweh will deliver you into my hand, and I will strike you down and cut off your head! … And all of this assembly will know that Yahweh does not rescue with sword or with spear, for the battle belongs to Yahweh.\"",
          "ref": "1 Samuel 17:46–47 (LEB)"
        }
      ]
    },
    {
      "id": "4-3-son-of-god",
      "cardId": "4-3",
      "revealNum": 2,
      "label": "Son of God",
      "threadId": "son-of-god",
      "threadName": "Son of God",
      "layer": 1,
      "totalLayers": 3,
      "body": "In the Bible, 'son of God' is family language for those Yahweh appoints to represent him — from humanity made in his image, to Israel as a nation, and here to the kings from David's line. Long before the New Testament, it meant a ruler who reflects God's heart as a son reflects his father, pointing toward a promised king whose throne would never end.",
      "quotes": [
        {
          "text": "\"I will be a father to him, and he will be a son for me… Your house and your kingdom shall endure forever before you; your throne shall be established forever.\"",
          "ref": "2 Samuel 7:14, 16 (LEB)"
        }
      ]
    },
    {
      "id": "4-4-temple",
      "cardId": "4-4",
      "revealNum": 4,
      "label": "Temple",
      "threadId": "god-s-dwelling-temple",
      "threadName": "God's Dwelling / Temple",
      "layer": 2,
      "totalLayers": 5,
      "body": "In the Bible, the Temple is far more than a meeting hall — it is a miniature Eden where heaven and earth overlap. Its golden garden carvings and cherubim deliberately recall Genesis, announcing that Yahweh has come to dwell with humanity.",
      "quotes": [
        {
          "text": "\"When the priests went out from the holy place, the cloud filled the house of Yahweh. The priests were not able to stand to minister because of the presence of the cloud, for the glory of Yahweh filled the house of Yahweh.\"",
          "ref": "1 Kings 8:10–11 (LEB)"
        }
      ]
    },
    {
      "id": "4-7-samaritans",
      "cardId": "4-7",
      "revealNum": 21,
      "label": "Samaritans",
      "threadId": "covenant-exile",
      "threadName": "Covenant & Exile",
      "layer": 4,
      "totalLayers": 4,
      "body": "When Assyria conquered northern Israel, they resettled the region of Samaria with foreign captives who mixed with the Israelites left behind. That tangled history explains the deep hostility between Jews and Samaritans centuries later in the Gospels — and why Jesus' kindness to Samaritans was so shocking.",
      "quotes": [
        {
          "text": "\"The king of Assyria brought from Babylonia, from Cush, from Arva, from Hamath, and Sepharvaim, and he settled them in the cities of Samaria in place of the Israelites, so they took possession of Samaria and lived in her cities.\"",
          "ref": "2 Kings 17:24 (LEB)"
        }
      ]
    },
    {
      "id": "5-2-exile",
      "cardId": "5-2",
      "revealNum": 7,
      "label": "exile",
      "threadId": "covenant-exile",
      "threadName": "Covenant & Exile",
      "layer": 1,
      "totalLayers": 4,
      "body": "Throughout the Bible, exile is more than a military defeat — it is a replay of humanity being driven out of Eden. Losing the land and the Temple forces Israel to face the bitter cost of breaking faith with Yahweh, while waiting to see if he will bring them home again.",
      "quotes": [
        {
          "text": "\"He burned the temple of Yahweh, the palace of the king, and all of the houses of Jerusalem… He and all the army of the Chaldeans who were with the imperial guard tore down the wall of Jerusalem all around.\"",
          "ref": "2 Kings 25:9–10 (LEB)"
        }
      ]
    },
    {
      "id": "5-3-son-of-the-gods",
      "cardId": "5-3",
      "revealNum": 27,
      "label": "son of the gods",
      "threadId": null,
      "threadName": null,
      "layer": null,
      "totalLayers": null,
      "body": "When he spots a mysterious fourth figure protecting Daniel's friends in the furnace, Nebuchadnezzar uses a pagan king's phrase for a heavenly being — \"the son of a god\". Even in exile, God sends his messenger into the fire to shield those who stay loyal to him.",
      "quotes": [
        {
          "text": "\"Look, I see four men unbound walking in the midst of the fire and there is no damage to them, and the appearance of the fourth man resembles the son of a god.\"",
          "ref": "Daniel 3:25 (LEB)"
        }
      ]
    },
    {
      "id": "5-5-gentile-deliverer",
      "cardId": "5-5",
      "revealNum": 12,
      "label": "Gentile deliverer",
      "threadId": "covenant-exile",
      "threadName": "Covenant & Exile",
      "layer": 2,
      "totalLayers": 4,
      "body": "Yahweh does not wait for an Israelite army to rescue Judah — he works through Cyrus, a pagan Persian emperor, to fulfil the words of Israel's prophets and open the road back to Jerusalem.",
      "quotes": [
        {
          "text": "\"Yahweh stirred the spirit of Cyrus king of Persia… ‘Thus says Cyrus king of Persia: Yahweh, the God of the heavens, has given me all the kingdoms of the earth. And he himself has appointed me to build a house for him in Jerusalem, which is in Judah.’\"",
          "ref": "Ezra 1:1–2 (LEB)"
        }
      ]
    },
    {
      "id": "6-1-the-lord",
      "cardId": "6-1",
      "revealNum": 6,
      "label": "the Lord",
      "threadId": "god-s-name",
      "threadName": "God's Name",
      "layer": 2,
      "totalLayers": 3,
      "body": "Out of reverence for speaking Yahweh's name aloud, Jewish readers said \"the Lord\" (*Adonai* in Hebrew, *Kyrios* in Greek) whenever they read Yahweh in Scripture. In Luke's Gospel, the angels hand that exact title straight to the newborn baby in Bethlehem — declaring that the God of Israel has arrived in person.",
      "quotes": [
        {
          "text": "\"that today a Savior, who is Christ the Lord, was born for you in the city of David.\"",
          "ref": "Luke 2:11 (LEB)"
        }
      ]
    },
    {
      "id": "6-1-immanuel",
      "cardId": "6-1",
      "revealNum": 6,
      "label": "Immanuel",
      "threadId": "god-s-dwelling-temple",
      "threadName": "God's Dwelling / Temple",
      "layer": 3,
      "totalLayers": 5,
      "body": "First spoken through the prophet Isaiah, the name Immanuel (\"God with us\") brings the whole Eden and Temple story into sharp focus. Instead of dwelling only on a mountain or inside a building, God has come to live among humanity in flesh and blood.",
      "quotes": [
        {
          "text": "\"Therefore the Lord himself will give you a sign. Look! the virgin is with child and she is about to give birth to a son, and she shall call his name ‘God with us.’\"",
          "ref": "Isaiah 7:14 (LEB)"
        }
      ]
    },
    {
      "id": "6-2-beloved-son",
      "cardId": "6-2",
      "revealNum": 37,
      "label": "beloved Son",
      "threadId": "son-of-god",
      "threadName": "Son of God",
      "layer": 2,
      "totalLayers": 3,
      "body": "At the Jordan River, the Father's voice brings together King David's royal \"Son of God\" promise (Psalm 2) and Isaiah's Suffering Servant (Isaiah 42). Jesus is both Israel's eternal King and the humble Servant who will reclaim Yahweh's kingdom through self-giving love.",
      "quotes": [
        {
          "text": "\"And behold, there was a voice from heaven saying, ‘This is my beloved Son, with whom I am well pleased.’\"",
          "ref": "Matthew 3:17 (LEB)"
        }
      ]
    },
    {
      "id": "6-6-lamb-of-god",
      "cardId": "6-6",
      "revealNum": 48,
      "label": "Lamb of God",
      "threadId": "substitute-lamb",
      "threadName": "Substitute / Lamb",
      "layer": 5,
      "totalLayers": 5,
      "body": "Here the Bible's story of a substitute reaches its centre: the Passover lamb of Exodus, the ram on Mount Moriah, and Isaiah's Suffering Servant all point directly to Jesus, who turns the Passover meal into a lasting remembrance of his own self-giving death.",
      "quotes": [
        {
          "text": "\"Look! The Lamb of God who takes away the sin of the world!\"",
          "ref": "John 1:29 (LEB)"
        },
        {
          "text": "\"This is my body which is given for you. Do this in remembrance of me. … This cup is the new covenant in my blood which is poured out for you.\"",
          "ref": "Luke 22:19–20 (LEB)"
        }
      ]
    },
    {
      "id": "6-7-suffering-servant",
      "cardId": "6-7",
      "revealNum": 9,
      "label": "Suffering Servant",
      "threadId": "substitute-lamb",
      "threadName": "Substitute / Lamb",
      "layer": 3,
      "totalLayers": 5,
      "body": "Centuries before Jesus walked the earth, the prophet Isaiah spoke of a righteous Servant who would be pierced for human rebellion so others could be healed. On the cross, Jesus fulfils both the Passover lamb and Isaiah's Suffering Servant — dying as the ultimate substitute before rising in victory.",
      "quotes": [
        {
          "text": "\"But he was pierced because of our transgressions, crushed because of our iniquities; the chastisement for our peace was upon him, and by his wounds we were healed.\"",
          "ref": "Isaiah 53:5 (LEB)"
        }
      ]
    },
    {
      "id": "7-1-babel-reversed",
      "cardId": "7-1",
      "revealNum": 24,
      "label": "Babel reversed",
      "threadId": "blessing-to-all-nations",
      "threadName": "Blessing to All Nations",
      "layer": 4,
      "totalLayers": 5,
      "body": "Luke's account of Pentecost deliberately echoes the Tower of Babel in reverse. Where humanity's rebellion once scrambled language and divided the nations, the Holy Spirit empowers Jesus' followers to speak across every border and reclaim the nations for Yahweh.",
      "quotes": [
        {
          "text": "\"And they were all filled with the Holy Spirit and began to speak in other languages as the Spirit gave them ability to speak out… we hear them speaking in our own languages the great deeds of God!\"",
          "ref": "Acts 2:4, 11 (LEB)"
        }
      ]
    },
    {
      "id": "7-4-clean-and-unclean",
      "cardId": "7-4",
      "revealNum": 10,
      "label": "clean and unclean",
      "threadId": "blessing-to-all-nations",
      "threadName": "Blessing to All Nations",
      "layer": 2,
      "totalLayers": 5,
      "body": "In the Old Testament, food laws marked Israel off as distinct from surrounding nations. Through Peter's vision, Yahweh shows that because of Jesus, the dividing wall is down — people from every nation are invited into his family on equal footing.",
      "quotes": [
        {
          "text": "\"The things which God has made clean, you must not consider unclean!\" … \"In truth I understand that God is not one who shows partiality, but in every nation the one who fears him and who does what is right is acceptable to him.\"",
          "ref": "Acts 10:15, 34–35 (LEB)"
        }
      ]
    },
    {
      "id": "7-5-one-family-in-christ",
      "cardId": "7-5",
      "revealNum": 46,
      "label": "one family in Christ",
      "threadId": "blessing-to-all-nations",
      "threadName": "Blessing to All Nations",
      "layer": 5,
      "totalLayers": 5,
      "body": "The Council of Jerusalem settles one of the most important questions in Christian history: Gentile believers do not become second-class guests or have to adopt Jewish ethnic markers — by faith in Jesus and the gift of the Spirit, every nation belongs equally in Yahweh's family.",
      "quotes": [
        {
          "text": "\"And God, who knows the heart, testified to them by giving them the Holy Spirit, just as he also did to us. And he made no distinction between us and them, cleansing their hearts by faith.\"",
          "ref": "Acts 15:8–9 (LEB)"
        }
      ]
    },
    {
      "id": "7-7-the-resurrection-of-the-dead",
      "cardId": "7-7",
      "revealNum": 13,
      "label": "the resurrection of the dead",
      "threadId": null,
      "threadName": null,
      "layer": null,
      "totalLayers": null,
      "body": "Rather than floating on clouds, the Bible's ultimate hope is bodily resurrection — the dead waking to real, renewed physical life when God puts his whole creation right.",
      "quotes": [
        {
          "text": "\"And many from those sleeping in the dusty ground will awake, some to everlasting life and some to disgrace and everlasting contempt.\"",
          "ref": "Daniel 12:2 (LEB)"
        }
      ]
    },
    {
      "id": "7-8-new-jerusalem",
      "cardId": "7-8",
      "revealNum": 52,
      "label": "New Jerusalem",
      "threadId": "god-s-dwelling-temple",
      "threadName": "God's Dwelling / Temple",
      "layer": 5,
      "totalLayers": 5,
      "body": "Every part of God's dwelling story — Eden's mountain, the Tabernacle, Solomon's Temple, and Immanuel walking among us — comes together in the New Jerusalem. There is no longer a separate Temple building because Yahweh and the Lamb dwell directly with humanity forever.",
      "quotes": [
        {
          "text": "\"And I heard a loud voice from the throne saying, ‘Behold, the dwelling of God is with humanity, and he will take up residence with them, and they will be his people and God himself will be with them.’\"",
          "ref": "Revelation 21:3 (LEB)"
        }
      ]
    }
  ]
};
