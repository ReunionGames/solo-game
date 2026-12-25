/* Chronicles of the Kingdom — Standalone Epic Journey Data (v1 14-Card Locked Pack)
   Source of truth: demo-14-locked-v1.md (25 Dec 2026) — 14 cards, 17 popovers, layered Discovery Journal.
   periodCatch milestone bumped 9 -> 10 so Period 7 (The Church, #10 7-4) is live when Period Catch opens. */
window.CK_EPIC_JOURNEY_DATA = {
  "STARTER_IDS": [
    "1-2",
    "4-3"
  ],
  "LANDMARK_ORDER": [
    "1-2",
    "4-3",
    "6-7",
    "3-4",
    "2-1",
    "5-5",
    "7-8"
  ],
  "GAME_MILESTONES": [
    {
      "id": "beforeAfter",
      "cards": 6,
      "slug": "before-or-after",
      "title": "Before or After",
      "settingName": "The Scribal Chamber",
      "bg": "../before-or-after/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/before-or-after.png",
      "howTo": "Decide whether each event happened before or after the event on the timeline.",
      "url": "../before-or-after/index.html"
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
      "url": "../falling-cards/index.html"
    },
    {
      "id": "timelineSort",
      "cards": 11,
      "slug": "tap-in-order",
      "title": "Timeline Sort",
      "settingName": "The Archivist's Courtyard",
      "bg": "../tap-in-order/assets/bg-desktop.webp",
      "emblem": "../assets/emblems/timeline-sort.png",
      "howTo": "Tap the events in order from earliest to latest.",
      "url": "../tap-in-order/index.html"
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
      "url": "../timeline-rush/index.html"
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
      "url": "../conquest/index.html"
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
      "n": 1,
      "period": 1,
      "number": 1,
      "title": "God's Plan to Create a Holy Family",
      "verse": "Ephesians 1:4-5",
      "desc": "Yahweh, through His Son, plans to create a holy family like Him. They will be a family who live with Him, image Him, and rule with Him forever",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-1-gods-plan-to-create-a-holy-family.webp",
      "back": "../discovery/cards/back/1-1-gods-plan-to-create-a-holy-family.webp",
      "reveal": "../discovery/cards/mystery/1-1-gods-plan-to-create-a-holy-family.webp"
    },
    {
      "id": "1-2",
      "n": 2,
      "period": 1,
      "number": 2,
      "title": "Creation of Heavens and Earth",
      "verse": "Genesis 1",
      "desc": "Yahweh creates the heavens and the earth, makes spiritual beings to rule the heavens, and humans in His image to live and rule with Him and spread His kingdom throughout all creation forever",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-2-creation-of-heavens-and-earth.webp",
      "back": "../discovery/cards/back/1-2-creation-of-heavens-and-earth.webp",
      "reveal": "../discovery/cards/mystery/1-2-creation-of-heavens-and-earth.webp",
      "demoOrder": 1,
      "bibleRef": "Genesis 1",
      "opener": "Yahweh makes a good world — and creates humanity to live and rule with him.",
      "p1": "The story begins with [[yahweh|Yahweh]] creating the heavens and the earth — the skies above and the land below. He makes spiritual beings to rule the heavens on his behalf, and he creates human beings in his own image to rule the earth. In the ancient world, a king would place an image or statue of himself in a territory to show who ruled there. Saying humans are made in Yahweh's image means we were designed to represent him — caring for his world and spreading his good kingdom across all of creation.",
      "p2": "Right at the centre is Eden, set on [[god-s-mountain|God's mountain]] where heaven and earth overlap — created to be a flourishing home where Yahweh, his spiritual family, and humanity live and walk together in the same space forever.",
      "closingBeat": "Everything is good, whole, and at peace — how will humanity rule the kingdom Yahweh has entrusted to them?"
    },
    {
      "id": "1-3",
      "n": 3,
      "period": 1,
      "number": 3,
      "title": "The Fall and the Promise",
      "verse": "Genesis 3",
      "desc": "Adam and Eve join the serpent in rebellion against Yahweh, bringing separation and death. Yahweh promises a saving son who will crush the serpent, defeat death, and redeem them",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-3-the-fall-and-the-promise.webp",
      "back": "../discovery/cards/back/1-3-the-fall-and-the-promise.webp",
      "reveal": "../discovery/cards/mystery/1-3-the-fall-and-the-promise.webp",
      "demoOrder": 5,
      "bibleRef": "Genesis 3",
      "opener": "Adam and Eve rebel alongside the serpent — yet Yahweh immediately promises a saving son.",
      "p1": "In the garden of Eden, a crafty spiritual rebel — the serpent — tempts Adam and Eve to distrust Yahweh and seize wisdom on their own terms. They eat the forbidden fruit, joining the serpent's rebellion and fracturing the bond between heaven and earth. Separation and death enter Yahweh's good world, and humanity is driven east out of Eden's garden.",
      "p2": "Yet even as he names the bitter cost of their rebellion, Yahweh refuses to abandon his human family. He speaks a startling promise straight to the serpent: one day, a saving son born of the woman will rise up to undo the serpent's ruin and finish the fight by [[crushing-the-serpent|crushing the serpent]].",
      "closingBeat": "Who will this promised rescuer be — and what will it cost him to undo Eden's ruin?"
    },
    {
      "id": "1-4",
      "n": 4,
      "period": 1,
      "number": 4,
      "title": "The Sons of God Rebel",
      "verse": "Genesis 6:1-7",
      "desc": "Following humanity's rebellion against Yahweh, some of the heavenly beings also rebel. They have babies with human women who become violent warrior giants called the Nephilim",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-4-the-sons-of-god-rebel.webp",
      "back": "../discovery/cards/back/1-4-the-sons-of-god-rebel.webp",
      "reveal": "../discovery/cards/mystery/1-4-the-sons-of-god-rebel.webp"
    },
    {
      "id": "1-5",
      "n": 5,
      "period": 1,
      "number": 5,
      "title": "The Flood and Noah's Ark",
      "verse": "Genesis 6-8",
      "desc": "Humanity becomes completely wicked and in sadness Yahweh wipes them out with a flood. Creation is renewed, humanity is rescued through Noah, and all in the Ark are saved",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-5-the-flood-and-noahs-ark.webp",
      "back": "../discovery/cards/back/1-5-the-flood-and-noahs-ark.webp",
      "reveal": "../discovery/cards/mystery/1-5-the-flood-and-noahs-ark.webp"
    },
    {
      "id": "1-6",
      "n": 6,
      "period": 1,
      "number": 6,
      "title": "The Tower of Babel",
      "verse": "Genesis 11, Deut 32:7-8",
      "desc": "Humanity rejects Yahweh as their God and builds a mountainous tower to reunite heaven and earth their own way. Yahweh scatters them into nations and hands them to created spiritual rulers",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-6-the-tower-of-babel.webp",
      "back": "../discovery/cards/back/1-6-the-tower-of-babel.webp",
      "reveal": "../discovery/cards/mystery/1-6-the-tower-of-babel.webp"
    },
    {
      "id": "1-7",
      "n": 7,
      "period": 1,
      "number": 7,
      "title": "The Call of Abram",
      "verse": "Genesis 12,15,17",
      "desc": "Yahweh chooses to be Abram's God. He tells him to leave for a promised land and promises a chosen son, a nation and a blessing for all humanity",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-7-the-call-of-abram.webp",
      "back": "../discovery/cards/back/1-7-the-call-of-abram.webp",
      "reveal": "../discovery/cards/mystery/1-7-the-call-of-abram.webp",
      "demoOrder": 11,
      "bibleRef": "Genesis 12, 15, 17",
      "opener": "Yahweh chooses Abram and promises him a son, a nation, and a blessing for all humanity.",
      "p1": "In a world that has walked away from its Creator, Yahweh starts his rescue plan with one ordinary, childless man named Abram. Yahweh chooses to be Abram's God and invites him to leave everything familiar behind for a promised land. Alongside that call, Yahweh pledges to give Abram a chosen son, build a great nation from his family, and pour out a [[blessing-for-all-nations|blessing for all nations]] through his line.",
      "p2": "At Creation, Yahweh made humanity to spread his good kingdom across the earth; after the Fall, he begins inviting people back into that calling through one family. Yet Abram and his wife Sarai are already old and have no children at all.",
      "closingBeat": "How will Yahweh keep a world-changing promise when the couple he chose cannot even start a family?"
    },
    {
      "id": "1-8",
      "n": 8,
      "period": 1,
      "number": 8,
      "title": "The Sacrifice of Isaac",
      "verse": "Genesis 22",
      "desc": "Yahweh calls Abraham to sacrifice his beloved promised son Isaac. As the father begins to offer up his innocent son, Yahweh provides a ram as a substitute",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-8-the-sacrifice-of-isaac.webp",
      "back": "../discovery/cards/back/1-8-the-sacrifice-of-isaac.webp",
      "reveal": "../discovery/cards/mystery/1-8-the-sacrifice-of-isaac.webp"
    },
    {
      "id": "1-9",
      "n": 9,
      "period": 1,
      "number": 9,
      "title": "Jacob Steals the Blessing",
      "verse": "Genesis 27",
      "desc": "In rebellion against Yahweh, Isaac plans to pass the promised blessing onto Esau his firstborn. In rebellion against his blind father, Jacob tricks him and steals it anyway",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-9-jacob-steals-the-blessing.webp",
      "back": "../discovery/cards/back/1-9-jacob-steals-the-blessing.webp",
      "reveal": "../discovery/cards/mystery/1-9-jacob-steals-the-blessing.webp"
    },
    {
      "id": "1-10",
      "n": 10,
      "period": 1,
      "number": 10,
      "title": "Joseph Rules Egypt",
      "verse": "Genesis 37, 39-41",
      "desc": "Jacob’s son Joseph is sold and betrayed, falsely accused and convicted, then exalted by Pharaoh and seated at his right hand to rule over Egypt",
      "unpack": "The Bible opens with God's plan to make a holy family who will live with him and share in ruling his creation.",
      "front": "../discovery/cards/front/1-10-joseph-rules-egypt.webp",
      "back": "../discovery/cards/back/1-10-joseph-rules-egypt.webp",
      "reveal": "../discovery/cards/mystery/1-10-joseph-rules-egypt.webp"
    },
    {
      "id": "2-1",
      "n": 11,
      "period": 2,
      "number": 1,
      "title": "The Plagues and Passover",
      "verse": "Exodus 7-12",
      "desc": "Through Moses, Yahweh plagues Egypt, defeating their gods, while passing over all who shelter under the shed blood of a substitutionary lamb that dies in their place",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-1-the-plagues-and-passover.webp",
      "back": "../discovery/cards/back/2-1-the-plagues-and-passover.webp",
      "reveal": "../discovery/cards/mystery/2-1-the-plagues-and-passover.webp",
      "demoOrder": 3,
      "bibleRef": "Exodus 7–12",
      "opener": "Yahweh defeats Egypt's gods and rescues everyone sheltered beneath the blood of a Passover lamb.",
      "p1": "Israel has been trapped in bitter slavery under Egypt's Pharaoh, who claims to rule like a god himself. Through Moses, Yahweh sends ten devastating plagues across Egypt — confronting and humbling the spiritual powers Egypt worships. On the final night, a deadly judgement sweeps through the land, yet Yahweh gives his people a way of safety: every household that shelters beneath the blood of a [[passover-lamb|Passover lamb]], given in their place, is spared.",
      "p2": "Yahweh isn't just freeing Israel from Pharaoh — he is rescuing them from rival gods too, bought at the cost of a substitute. He is pulling a people out of slavery so they can know him and live under his good rule again.",
      "closingBeat": "If a lamb's blood could shelter Israel for one night in Egypt, could a greater substitute one day rescue people from death itself?"
    },
    {
      "id": "2-2",
      "n": 12,
      "period": 2,
      "number": 2,
      "title": "Moses Parts the Sea",
      "verse": "Exodus 13-14",
      "desc": "Moses leads Israel out of Egypt, the land of slavery. Passing through the sea, they leave their identity as slaves behind and enter a new life of freedom",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-2-moses-parts-the-sea.webp",
      "back": "../discovery/cards/back/2-2-moses-parts-the-sea.webp",
      "reveal": "../discovery/cards/mystery/2-2-moses-parts-the-sea.webp"
    },
    {
      "id": "2-3",
      "n": 13,
      "period": 2,
      "number": 3,
      "title": "Ten Commandments and Golden Calf",
      "verse": "Exodus 19-20, 32",
      "desc": "Yahweh reveals who He is to Israel and how His people are to live in His image and likeness. Within weeks Israel rebels and worships a golden statue made in the image of a calf",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-3-ten-commandments-and-golden-calf.webp",
      "back": "../discovery/cards/back/2-3-ten-commandments-and-golden-calf.webp",
      "reveal": "../discovery/cards/mystery/2-3-ten-commandments-and-golden-calf.webp",
      "demoOrder": 14,
      "bibleRef": "Exodus 19–20, 32",
      "opener": "Yahweh enters a covenant with Israel at Sinai — and within weeks they worship a golden calf.",
      "p1": "Freshly rescued from Egypt, Israel gathers at the foot of Mount Sinai, where Yahweh speaks from fire and cloud. He introduces himself by name — [[i-am-yahweh-your-god|I am Yahweh, your God]] — gives them the Ten Commandments, and invites them into a binding [[covenant|covenant]], showing how to live once again as his true image and likeness in the world. Yet while Moses is still up on the mountain, the people grow impatient, melt down their gold, and worship a lifeless statue shaped like a calf.",
      "p2": "Humanity was created to be Yahweh's living image on earth — yet within weeks of being freed, Israel trades the living God for a golden statue made by their own hands.",
      "closingBeat": "If even a rescued nation cannot stay faithful to Yahweh for forty days, how will humanity ever learn to reflect him truly?"
    },
    {
      "id": "2-4",
      "n": 14,
      "period": 2,
      "number": 4,
      "title": "The Tabernacle and the Ark",
      "verse": "Exodus 35-40",
      "desc": "Israel makes a tent for Yahweh so He can once again live with his people like He did in Eden, and a golden box chair to represent His presence and covenant with Israel",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-4-the-tabernacle-and-the-ark.webp",
      "back": "../discovery/cards/back/2-4-the-tabernacle-and-the-ark.webp",
      "reveal": "../discovery/cards/mystery/2-4-the-tabernacle-and-the-ark.webp"
    },
    {
      "id": "2-5",
      "n": 15,
      "period": 2,
      "number": 5,
      "title": "12 Spies and Israel's Rebellion",
      "verse": "Numbers 13-14",
      "desc": "The Israelites reach the land promised to Abraham. Yahweh promises to deliver it to them but 10 of the spies say the violent Nephilim giants live there, so the Israelites rebel in fear",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-5-12-spies-and-israels-rebellion.webp",
      "back": "../discovery/cards/back/2-5-12-spies-and-israels-rebellion.webp",
      "reveal": "../discovery/cards/mystery/2-5-12-spies-and-israels-rebellion.webp"
    },
    {
      "id": "2-6",
      "n": 16,
      "period": 2,
      "number": 6,
      "title": "Entering the Promised Land",
      "verse": "Joshua 1-4",
      "desc": "After 40 years wandering in the wilderness while the older rebellious generation dies, Joshua leads the Israelites through the Jordan into the promised land to defeat the giants and their allies",
      "unpack": "Abraham's descendants end up as slaves in Egypt, so God rescues them through the Passover lamb and leads them through the sea into freedom.",
      "front": "../discovery/cards/front/2-6-entering-the-promised-land.webp",
      "back": "../discovery/cards/back/2-6-entering-the-promised-land.webp",
      "reveal": "../discovery/cards/mystery/2-6-entering-the-promised-land.webp"
    },
    {
      "id": "3-1",
      "n": 17,
      "period": 3,
      "number": 1,
      "title": "The Fall of Jericho",
      "verse": "Joshua 5-6",
      "desc": "In obedience to Yahweh, the Israelites defeat Jericho His way by marching around the city until its walls fall down, but Rahab, a Gentile, is spared because of her trust in Yahweh",
      "unpack": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out.",
      "front": "../discovery/cards/front/3-1-the-fall-of-jericho.webp",
      "back": "../discovery/cards/back/3-1-the-fall-of-jericho.webp",
      "reveal": "../discovery/cards/mystery/3-1-the-fall-of-jericho.webp"
    },
    {
      "id": "3-2",
      "n": 18,
      "period": 3,
      "number": 2,
      "title": "Gideon and the 300 Defeat Midian",
      "verse": "Judges 6-7",
      "desc": "After shrinking Gideon's army from 32,000 to 300 men, Yahweh miraculously gives them victory over the Midianites using clay pots, torches, trumpets and shouting",
      "unpack": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out.",
      "front": "../discovery/cards/front/3-2-gideon-and-the-300-defeat-midian.webp",
      "back": "../discovery/cards/back/3-2-gideon-and-the-300-defeat-midian.webp",
      "reveal": "../discovery/cards/mystery/3-2-gideon-and-the-300-defeat-midian.webp"
    },
    {
      "id": "3-3",
      "n": 19,
      "period": 3,
      "number": 3,
      "title": "Samson Destroys Dagon's Temple",
      "verse": "Judges 13-16",
      "desc": "Yahweh gives Samson great strength to fight the Philistines, but Samson behaves like the violent giants they follow. In his death he destroys the temple of Dagon and kills 3000 Philistines",
      "unpack": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out.",
      "front": "../discovery/cards/front/3-3-samson-destroys-dagons-temple.webp",
      "back": "../discovery/cards/back/3-3-samson-destroys-dagons-temple.webp",
      "reveal": "../discovery/cards/mystery/3-3-samson-destroys-dagons-temple.webp"
    },
    {
      "id": "3-4",
      "n": 20,
      "period": 3,
      "number": 4,
      "title": "Boaz Redeems Ruth",
      "verse": "Ruth 1-4",
      "desc": "Boaz redeems Ruth, a Gentile from an enemy nation, by marrying her, welcoming and loving her as part of Yahweh’s family, and giving her children and an inheritance",
      "unpack": "In the middle of all that failure, God welcomes outsiders like Rahab and Ruth into his family and calls young Samuel to prepare the way for the kings to come.",
      "front": "../discovery/cards/front/3-4-boaz-redeems-ruth.webp",
      "back": "../discovery/cards/back/3-4-boaz-redeems-ruth.webp",
      "reveal": "../discovery/cards/mystery/3-4-boaz-redeems-ruth.webp",
      "demoOrder": 8,
      "bibleRef": "Ruth 1–4",
      "opener": "Boaz marries and redeems Ruth, welcoming an outsider from rival Moab right into Yahweh's family.",
      "p1": "During a dark and chaotic time in Israel, a widowed Gentile (someone from outside Israel) from the rival nation of Moab refuses to abandon her grieving Israelite mother-in-law, Naomi. Ruth chooses to trust Yahweh and travel back to Bethlehem with nothing to her name. There, a generous landowner named Boaz steps forward as her [[kinsman-redeemer|kinsman-redeemer]] — marrying Ruth, loving her as part of Yahweh's people, and giving her children and a lasting inheritance.",
      "p2": "At a time when Israel keeps forgetting Yahweh's goodness, one faithful man reflects Yahweh's own heart by rescuing a vulnerable outsider. Even better, Ruth's son becomes the grandfather of King David himself — weaving a former outsider right into Israel's royal family tree.",
      "closingBeat": "If Yahweh welcomes a Moabite widow into the very line of kings, who else might he one day invite into his family?"
    },
    {
      "id": "3-5",
      "n": 21,
      "period": 3,
      "number": 5,
      "title": "God Calls Samuel in the Tabernacle",
      "verse": "1 Samuel 1-3",
      "desc": "Hannah sacrificially gives Yahweh her one and only promised son. Yahweh calls him to lead Israel as a faithful prophet and priestly servant",
      "unpack": "Now in the promised land, Israel keeps drifting away from God, yet God still raises up leaders to rescue them whenever they cry out.",
      "front": "../discovery/cards/front/3-5-god-calls-samuel-in-the-tabernacle.webp",
      "back": "../discovery/cards/back/3-5-god-calls-samuel-in-the-tabernacle.webp",
      "reveal": "../discovery/cards/mystery/3-5-god-calls-samuel-in-the-tabernacle.webp"
    },
    {
      "id": "4-1",
      "n": 22,
      "period": 4,
      "number": 1,
      "title": "Saul Becomes King",
      "verse": "1 Samuel 8-11",
      "desc": "Israel rejects Yahweh as king, wanting a giant warrior king like the surrounding nations. Yahweh gives them Saul, who turns out to be selfish and violent just like the giants",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-1-saul-becomes-king.webp",
      "back": "../discovery/cards/back/4-1-saul-becomes-king.webp",
      "reveal": "../discovery/cards/mystery/4-1-saul-becomes-king.webp"
    },
    {
      "id": "4-2",
      "n": 23,
      "period": 4,
      "number": 2,
      "title": "David Defeats Goliath",
      "verse": "1 Samuel 17",
      "desc": "The giant Philistine champion Goliath challenges Saul, Israel’s giant-like champion, to combat. Saul is afraid, so Yahweh sends little David to defeat the giant and cut off his head",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-2-david-defeats-goliath.webp",
      "back": "../discovery/cards/back/4-2-david-defeats-goliath.webp",
      "reveal": "../discovery/cards/mystery/4-2-david-defeats-goliath.webp"
    },
    {
      "id": "4-3",
      "n": 24,
      "period": 4,
      "number": 3,
      "title": "God's Promise to King David",
      "verse": "2 Samuel 7",
      "desc": "Yahweh promises David an everlasting kingdom and that He will raise up a chosen descendant who will reign forever on David’s throne as the Son of God",
      "unpack": "God promises David an everlasting kingdom through a chosen descendant, and David's son Solomon builds a permanent temple for God's presence.",
      "front": "../discovery/cards/front/4-3-gods-promise-to-king-david.webp",
      "back": "../discovery/cards/back/4-3-gods-promise-to-king-david.webp",
      "reveal": "../discovery/cards/mystery/4-3-gods-promise-to-king-david.webp",
      "demoOrder": 2,
      "bibleRef": "2 Samuel 7",
      "opener": "Yahweh promises King David an everlasting kingdom through a chosen descendant.",
      "p1": "David is king over Israel, Yahweh's own people, and Yahweh makes him a staggering promise: not just a good reign for a single lifetime, but a kingdom that will never end. He pledges to raise up a chosen descendant from David's own family line who will rule on his throne forever and be called the [[son-of-god|Son of God]].",
      "p2": "Right back in Eden, Yahweh made humanity to represent him and spread his good kingdom across the earth. Now he promises to bring that everlasting rule through one royal family — David's. Yet no ordinary human king lives forever.",
      "closingBeat": "Who from David's line could possibly sit on his throne and rule without end?"
    },
    {
      "id": "4-4",
      "n": 25,
      "period": 4,
      "number": 4,
      "title": "King Solomon Builds the Temple",
      "verse": "1 Kings 5-8",
      "desc": "Solomon carries out David’s plan to build a permanent temple for Yahweh to replace the tabernacle - a house where God’s very presence comes to live among His people like He did in Eden",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-4-king-solomon-builds-the-temple.webp",
      "back": "../discovery/cards/back/4-4-king-solomon-builds-the-temple.webp",
      "reveal": "../discovery/cards/mystery/4-4-king-solomon-builds-the-temple.webp",
      "demoOrder": 4,
      "bibleRef": "1 Kings 5–8",
      "opener": "King Solomon builds a permanent house where Yahweh's own presence comes to live among his people.",
      "p1": "King David's son Solomon carries out his father's dream, giving Israel a grand, permanent [[temple|Temple]] in Jerusalem. Inside, the walls are carved with garden imagery — palm trees, flowers, and guardian cherubim — echoing the mountain garden of Eden. When the priests dedicate the building, Yahweh's glorious cloud fills the house so thickly that nobody can even stand inside.",
      "p2": "Eden was the mountain garden where heaven and earth met as Yahweh designed. Now, in the heart of Jerusalem, Yahweh's own presence has come to dwell right in the middle of his people.",
      "closingBeat": "Yet a stone house still depends on the faithfulness of the kings and people who worship there."
    },
    {
      "id": "4-5",
      "n": 26,
      "period": 4,
      "number": 5,
      "title": "The Kingdom Splits in Two",
      "verse": "1 Kings 11-12",
      "desc": "Because Solomon worships other gods, Yahweh splits the kingdom: Israel in the north ruled by rebels, and Judah in the south ruled by David’s line as Yahweh promised",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-5-the-kingdom-splits-in-two.webp",
      "back": "../discovery/cards/back/4-5-the-kingdom-splits-in-two.webp",
      "reveal": "../discovery/cards/mystery/4-5-the-kingdom-splits-in-two.webp"
    },
    {
      "id": "4-6",
      "n": 27,
      "period": 4,
      "number": 6,
      "title": "Jonah Sent to Nineveh",
      "verse": "Jonah 1-4",
      "desc": "Yahweh sends Jonah to proclaim judgment to Israel’s enemy Assyria, but Jonah would rather die than see them saved. When they repent, Yahweh shows them mercy, just as Jonah feared",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-6-jonah-sent-to-nineveh.webp",
      "back": "../discovery/cards/back/4-6-jonah-sent-to-nineveh.webp",
      "reveal": "../discovery/cards/mystery/4-6-jonah-sent-to-nineveh.webp"
    },
    {
      "id": "4-7",
      "n": 28,
      "period": 4,
      "number": 7,
      "title": "Israel Exiled by Assyria",
      "verse": "2 Kings 17",
      "desc": "Because the northern kingdom of Israel keeps disobeying Yahweh, He sends Assyria to conquer them; the people are mixed with Gentiles and become the Samaritans",
      "unpack": "Israel asks for a king like the nations around them, so God gives them Saul and later raises up David to defeat Goliath.",
      "front": "../discovery/cards/front/4-7-israel-exiled-by-assyria.webp",
      "back": "../discovery/cards/back/4-7-israel-exiled-by-assyria.webp",
      "reveal": "../discovery/cards/mystery/4-7-israel-exiled-by-assyria.webp"
    },
    {
      "id": "5-1",
      "n": 29,
      "period": 5,
      "number": 1,
      "title": "Babylon Exiles Judah's Elites",
      "verse": "2 Kings 24",
      "desc": "Like the northern kingdom, the southern kingdom of Judah is unfaithful to Yahweh, so Babylon conquers them, replaces their king, and carries away the wealthy and skilled into exile",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-1-babylon-exiles-judahs-elites.webp",
      "back": "../discovery/cards/back/5-1-babylon-exiles-judahs-elites.webp",
      "reveal": "../discovery/cards/mystery/5-1-babylon-exiles-judahs-elites.webp"
    },
    {
      "id": "5-2",
      "n": 30,
      "period": 5,
      "number": 2,
      "title": "The Walls and Temple Destroyed",
      "verse": "2 Kings 25",
      "desc": "Judah rebels against Babylonian rule, so Jerusalem is besieged by Nebuchadnezzar. The temple is burned down, the city walls destroyed, and the remaining people are exiled to Babylon",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-2-the-walls-and-temple-destroyed.webp",
      "back": "../discovery/cards/back/5-2-the-walls-and-temple-destroyed.webp",
      "reveal": "../discovery/cards/mystery/5-2-the-walls-and-temple-destroyed.webp",
      "demoOrder": 7,
      "bibleRef": "2 Kings 25",
      "opener": "Babylon burns Jerusalem's Temple, tears down its walls, and drives Judah into exile.",
      "p1": "After years of turning away from Yahweh and defying Babylon, the disaster Israel's prophets warned about finally strikes. King Nebuchadnezzar's army besieges Jerusalem, starves the city, and breaks through its defences. Solomon's magnificent Temple is looted and burned to the ground, the city walls are smashed flat, and the surviving people are marched off into [[exile|exile]] in Babylon.",
      "p2": "It feels like Eden's heartbreak happening all over again. Just as Adam and Eve were sent out of the garden when they rejected Yahweh's rule, Judah is now cast out of the promised land with no king on David's throne and no Temple standing in Jerusalem.",
      "closingBeat": "Has Israel's rebellion finally killed off Yahweh's promises to David and the world?"
    },
    {
      "id": "5-3",
      "n": 31,
      "period": 5,
      "number": 3,
      "title": "The Golden Statue and Fiery Furnace",
      "verse": "Daniel 3",
      "desc": "King Nebuchadnezzar orders everyone to bow down to a golden statue made in his image. Daniel's friends refuse and are thrown into a furnace, but are saved by a 'son of the gods'",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-3-the-golden-statue-and-fiery-furnace.webp",
      "back": "../discovery/cards/back/5-3-the-golden-statue-and-fiery-furnace.webp",
      "reveal": "../discovery/cards/mystery/5-3-the-golden-statue-and-fiery-furnace.webp"
    },
    {
      "id": "5-4",
      "n": 32,
      "period": 5,
      "number": 4,
      "title": "Daniel in the Lions' Den",
      "verse": "Daniel 6",
      "desc": "The Persian officials become jealous of Daniel, who is about to become ruler of the Babylonian province. They trick the king, Darius the Mede, into throwing Daniel into the lions’ den",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-4-daniel-in-the-lions-den.webp",
      "back": "../discovery/cards/back/5-4-daniel-in-the-lions-den.webp",
      "reveal": "../discovery/cards/mystery/5-4-daniel-in-the-lions-den.webp"
    },
    {
      "id": "5-5",
      "n": 33,
      "period": 5,
      "number": 5,
      "title": "Cyrus Decrees the Jews Can Return",
      "verse": "Ezra 1-4",
      "desc": "Chosen by Yahweh, Cyrus, the Gentile king of Persia, conquers Babylon and frees the Jews to return to Jerusalem from exile. A first wave of exiles returns and begins rebuilding the temple",
      "unpack": "In time, God moves the kings of Persia to send the Jews home to rebuild the temple and Jerusalem's walls, so his people and his promises are still standing when the Messiah arrives.",
      "front": "../discovery/cards/front/5-5-cyrus-decrees-the-jews-can-return.webp",
      "back": "../discovery/cards/back/5-5-cyrus-decrees-the-jews-can-return.webp",
      "reveal": "../discovery/cards/mystery/5-5-cyrus-decrees-the-jews-can-return.webp",
      "demoOrder": 12,
      "bibleRef": "Ezra 1–4",
      "opener": "Yahweh uses a Gentile Persian king to conquer Babylon and send the Jewish exiles home.",
      "p1": "For decades, the Jewish exiles have lived far from Jerusalem under Babylon's thumb, wondering if their story is finished. Then, almost overnight, Babylon falls — and Cyrus, the Gentile king of Persia, issues a decree. Chosen and stirred by Yahweh himself as an unexpected [[gentile-deliverer|Gentile deliverer]], Cyrus frees the Jews to return to their homeland, and a first wave of exiles journeys back to Jerusalem to start rebuilding the Temple.",
      "p2": "Even when Israel's own kings failed and the Temple lay in ashes, Yahweh never lost control of the nations or forgot his promises. He can move the heart of the mightiest foreign emperor on earth to bring his people home.",
      "closingBeat": "Returning to a ruined city is only the first step — rebuilding a broken people will take far more than a foreign king's decree."
    },
    {
      "id": "5-6",
      "n": 34,
      "period": 5,
      "number": 6,
      "title": "Zerubbabel Rebuilds the Temple",
      "verse": "Ezra 5-6",
      "desc": "Darius the Great, king of Persia, orders the Persian officials to stop getting in the way of Zerubbabel and the Jews rebuilding the temple and instead help and pay for it to be fixed and dedicated",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-6-zerubbabel-rebuilds-the-temple.webp",
      "back": "../discovery/cards/back/5-6-zerubbabel-rebuilds-the-temple.webp",
      "reveal": "../discovery/cards/mystery/5-6-zerubbabel-rebuilds-the-temple.webp"
    },
    {
      "id": "5-7",
      "n": 35,
      "period": 5,
      "number": 7,
      "title": "Esther Becomes Queen",
      "verse": "Esther 1-8",
      "desc": "Esther marries Xerxes, king of Persia. As queen, she risks her life and saves the remaining Jewish exiles scattered throughout the Persian empire from being killed",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-7-esther-becomes-queen.webp",
      "back": "../discovery/cards/back/5-7-esther-becomes-queen.webp",
      "reveal": "../discovery/cards/mystery/5-7-esther-becomes-queen.webp"
    },
    {
      "id": "5-8",
      "n": 36,
      "period": 5,
      "number": 8,
      "title": "Nehemiah Rebuilds the Walls",
      "verse": "Nehemiah 1-6",
      "desc": "Artaxerxes, king of Persia, grants Nehemiah’s request to return to Jerusalem and rebuild the walls. Nehemiah becomes governor of Jerusalem, and the wall is rebuilt",
      "unpack": "Because the southern kingdom of Judah also turns away from God, Babylon conquers Jerusalem, burns the temple, and carries the people into exile.",
      "front": "../discovery/cards/front/5-8-nehemiah-rebuilds-the-walls.webp",
      "back": "../discovery/cards/back/5-8-nehemiah-rebuilds-the-walls.webp",
      "reveal": "../discovery/cards/mystery/5-8-nehemiah-rebuilds-the-walls.webp"
    },
    {
      "id": "6-1",
      "n": 37,
      "period": 6,
      "number": 1,
      "title": "Jesus Born in Bethlehem",
      "verse": "Mt 1-2, Lk 1-2",
      "desc": "In fulfilment of Yahweh’s promises, the saving Son and ruler of the eternal kingdom, Immanuel, God dwelling with us as His perfect image, is born in the line of David",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-1-jesus-born-in-bethlehem.webp",
      "back": "../discovery/cards/back/6-1-jesus-born-in-bethlehem.webp",
      "reveal": "../discovery/cards/mystery/6-1-jesus-born-in-bethlehem.webp",
      "demoOrder": 6,
      "bibleRef": "Mt 1–2, Lk 1–2",
      "opener": "The promised Son and eternal King arrives in Bethlehem — God himself dwelling with us.",
      "p1": "In the very town where King David once grew up, after generations of waiting, a baby is born into David's royal family line. He is the saving son promised back in Eden and the everlasting ruler promised to David — yet the angels call him [[the-lord|the Lord]], and the prophets call him [[immanuel|Immanuel]], meaning \"God with us\". Yahweh's own presence is no longer housed behind stone walls, but stepping into the world as a human being and God's perfect image.",
      "p2": "For generations, humanity failed to represent Yahweh faithfully, and even the grandest Temple could not heal the rift between heaven and earth. Now the true image of God has arrived in person, wrapped in strips of cloth and laid in a feeding trough.",
      "closingBeat": "The rightful King of creation has arrived — and almost nobody notices."
    },
    {
      "id": "6-2",
      "n": 38,
      "period": 6,
      "number": 2,
      "title": "Jesus Baptised by John",
      "verse": "Mt 3, Mk 1, Lk 3, Jn 1",
      "desc": "Jesus passes through the waters of the Jordan like a new Joshua. The Father speaks and the Spirit descends, confirming His sonship and declaring that Yahweh’s kingdom is about to be reclaimed",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-2-jesus-baptised-by-john.webp",
      "back": "../discovery/cards/back/6-2-jesus-baptised-by-john.webp",
      "reveal": "../discovery/cards/mystery/6-2-jesus-baptised-by-john.webp"
    },
    {
      "id": "6-3",
      "n": 39,
      "period": 6,
      "number": 3,
      "title": "Jesus Tempted in the Wilderness",
      "verse": "Mt 4, Mk 1, Lk 4",
      "desc": "Jesus enters the wilderness for forty days, overcoming the serpent by remaining perfectly faithful to Yahweh and passing the tests that Adam and Israel failed",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-3-jesus-tempted-in-the-wilderness.webp",
      "back": "../discovery/cards/back/6-3-jesus-tempted-in-the-wilderness.webp",
      "reveal": "../discovery/cards/mystery/6-3-jesus-tempted-in-the-wilderness.webp"
    },
    {
      "id": "6-4",
      "n": 40,
      "period": 6,
      "number": 4,
      "title": "Jesus Chooses 12 Disciples",
      "verse": "Mt 10, Mk 3, Lk 6",
      "desc": "Like Joshua and the 12 tribes, Jesus leads his disciples into direct confrontation, teaching them to proclaim the arrival of the kingdom of God, heal the sick and drive out demons",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-4-jesus-chooses-12-disciples.webp",
      "back": "../discovery/cards/back/6-4-jesus-chooses-12-disciples.webp",
      "reveal": "../discovery/cards/mystery/6-4-jesus-chooses-12-disciples.webp"
    },
    {
      "id": "6-5",
      "n": 41,
      "period": 6,
      "number": 5,
      "title": "Jesus Enters Jerusalem (Palm Sunday)",
      "verse": "Mt 21, Mk 11, Lk 19, Jn 12",
      "desc": "The crowds gathered for Passover, amazed by Jesus reputation and Lazarus returning from the dead, welcome Him to Jerusalem calling Him 'king of Israel'",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-5-jesus-enters-jerusalem-palm-sunday.webp",
      "back": "../discovery/cards/back/6-5-jesus-enters-jerusalem-palm-sunday.webp",
      "reveal": "../discovery/cards/mystery/6-5-jesus-enters-jerusalem-palm-sunday.webp"
    },
    {
      "id": "6-6",
      "n": 42,
      "period": 6,
      "number": 6,
      "title": "Jesus and Disciples' Last Supper",
      "verse": "Mt 26, Mk 14, Lk 22",
      "desc": "Jesus, the Lamb of God who takes away the sin of the world, celebrates Passover with His disciples and gives them bread and wine as his body and blood, to remember Him",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-6-jesus-and-disciples-last-supper.webp",
      "back": "../discovery/cards/back/6-6-jesus-and-disciples-last-supper.webp",
      "reveal": "../discovery/cards/mystery/6-6-jesus-and-disciples-last-supper.webp"
    },
    {
      "id": "6-7",
      "n": 43,
      "period": 6,
      "number": 7,
      "title": "Jesus Crucifixion and Resurrection",
      "verse": "Mt 27+, Mk 15+, Lk 23+, Jn 19+",
      "desc": "In the ultimate act of rebellion, humanity kills Yahweh's beloved Son: the suffering servant and promised messiah. But Yahweh vindicates Jesus and resurrects Him conquering darkness and death",
      "unpack": "At the cross he gives his life as the Passover Lamb, rises from the dead to conquer darkness and death, and sends his disciples out to welcome everyone into God's family.",
      "front": "../discovery/cards/front/6-7-jesus-crucifixion-and-resurrection.webp",
      "back": "../discovery/cards/back/6-7-jesus-crucifixion-and-resurrection.webp",
      "reveal": "../discovery/cards/mystery/6-7-jesus-crucifixion-and-resurrection.webp",
      "demoOrder": 9,
      "bibleRef": "Mt 27+, Mk 15+, Lk 23+, Jn 19+",
      "opener": "Humanity kills Yahweh's beloved Son — and Yahweh raises him from the dead to conquer darkness.",
      "p1": "In the ultimate act of human rebellion, religious leaders and Roman soldiers unite to nail Jesus to a cross. He dies as the promised Messiah (God's chosen King) and the [[suffering-servant|Suffering Servant]] — the innocent substitute bearing the full weight of sin, violence, and death in humanity's place. For three days it looks as though the serpent, the powers of darkness, and the grave have won for good.",
      "p2": "Then Sunday morning breaks everything open. Yahweh vindicates his Son and raises Jesus bodily from the dead, shattering the grip of death and disarming every rebel power. The saving son promised in Eden has struck the serpent's head, the true Passover lamb has shed his blood, and King David's eternal ruler is alive forever.",
      "closingBeat": null
    },
    {
      "id": "6-8",
      "n": 44,
      "period": 6,
      "number": 8,
      "title": "Jesus Great Commission and Ascension",
      "verse": "Matthew 28, Acts 1",
      "desc": "Jesus sends his disciples to spread the good news that he has defeated the powers of darkness as the rescuing son promised to Adam and Eve, and that all are welcome in Yahweh’s family",
      "unpack": "Everything the Old Testament promised comes together in Jesus, the Son of God born in Bethlehem in the line of David.",
      "front": "../discovery/cards/front/6-8-jesus-great-commission-and-ascension.webp",
      "back": "../discovery/cards/back/6-8-jesus-great-commission-and-ascension.webp",
      "reveal": "../discovery/cards/mystery/6-8-jesus-great-commission-and-ascension.webp"
    },
    {
      "id": "7-1",
      "n": 45,
      "period": 7,
      "number": 1,
      "title": "Holy Spirit Given at Pentecost",
      "verse": "Acts 2",
      "desc": "The Holy Spirit of Yahweh descends on the disciples. People from every nation hear the good news of Jesus in their language, reversing the division of Babel. A harvest begins as the Church is born",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-1-holy-spirit-given-at-pentecost.webp",
      "back": "../discovery/cards/back/7-1-holy-spirit-given-at-pentecost.webp",
      "reveal": "../discovery/cards/mystery/7-1-holy-spirit-given-at-pentecost.webp"
    },
    {
      "id": "7-2",
      "n": 46,
      "period": 7,
      "number": 2,
      "title": "Stephen Stoned and Church Scattered",
      "verse": "Acts 6-8",
      "desc": "A Church deacon is stoned to death for confronting Israel’s leaders. The Church is persecuted and scatters, spreading the good news to the nations as they go, fulfilling Jesus’ command",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-2-stephen-stoned-and-church-scattered.webp",
      "back": "../discovery/cards/back/7-2-stephen-stoned-and-church-scattered.webp",
      "reveal": "../discovery/cards/mystery/7-2-stephen-stoned-and-church-scattered.webp"
    },
    {
      "id": "7-3",
      "n": 47,
      "period": 7,
      "number": 3,
      "title": "Jesus Converts Paul",
      "verse": "Acts 9",
      "desc": "Saul persecutes the scattered Church until Jesus appears and blinds him on the road to Damascus. Ananias heals and baptises him, and he becomes Paul the apostle",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-3-jesus-converts-paul.webp",
      "back": "../discovery/cards/back/7-3-jesus-converts-paul.webp",
      "reveal": "../discovery/cards/mystery/7-3-jesus-converts-paul.webp"
    },
    {
      "id": "7-4",
      "n": 48,
      "period": 7,
      "number": 4,
      "title": "Cornelius the First Gentile Convert",
      "verse": "Acts 10-11",
      "desc": "Peter has a vision of unclean animals that Yahweh declares clean, showing Gentiles can be part of His family. He visits a Roman centurion and his family, who become the first Gentile disciples",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-4-cornelius-the-first-gentile-convert.webp",
      "back": "../discovery/cards/back/7-4-cornelius-the-first-gentile-convert.webp",
      "reveal": "../discovery/cards/mystery/7-4-cornelius-the-first-gentile-convert.webp",
      "demoOrder": 10,
      "bibleRef": "Acts 10–11",
      "opener": "Yahweh shows Peter that outsiders from every nation are welcome, and a Roman officer's household joins Jesus' family.",
      "p1": "Up on a rooftop in Joppa, the apostle Peter receives a startling vision: a sheet full of animals Israel's law called unclean, and a voice from heaven commanding him to eat. Yahweh makes the message unmistakable: the old dividing line between [[clean-and-unclean|clean and unclean]] is gone, because Gentile outsiders (people from nations outside Israel) are welcome in his family too. Straight away, Peter travels to the home of Cornelius, a Roman centurion, and shares the good news of Jesus.",
      "p2": "Before Peter has even finished speaking, God's own Spirit pours out on Cornelius and his whole household, welcoming the first Gentile household straight into Jesus' family. A Roman soldier — representing the very empire occupying Israel — is received as a brother at the table of Yahweh.",
      "closingBeat": "If even a Roman officer can step straight into Yahweh's family, who could possibly be beyond his reach?"
    },
    {
      "id": "7-5",
      "n": 49,
      "period": 7,
      "number": 5,
      "title": "The Council of Jerusalem",
      "verse": "Acts 15",
      "desc": "The apostles and Church leaders meet in Jerusalem. Led by the Holy Spirit, they decide that Gentiles can become Christians without having to become Jews first",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-5-the-council-of-jerusalem.webp",
      "back": "../discovery/cards/back/7-5-the-council-of-jerusalem.webp",
      "reveal": "../discovery/cards/mystery/7-5-the-council-of-jerusalem.webp"
    },
    {
      "id": "7-6",
      "n": 50,
      "period": 7,
      "number": 6,
      "title": "Jesus Visits John on Patmos",
      "verse": "Revelation 1, 22",
      "desc": "John, the last living apostle, is visited by Jesus while in exile on Patmos. He writes the letter of the Revelation to seven churches, sharing the visions and message of hope Jesus reveals to him",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-6-jesus-visits-john-on-patmos.webp",
      "back": "../discovery/cards/back/7-6-jesus-visits-john-on-patmos.webp",
      "reveal": "../discovery/cards/mystery/7-6-jesus-visits-john-on-patmos.webp"
    },
    {
      "id": "7-7",
      "n": 51,
      "period": 7,
      "number": 7,
      "title": "Jesus' Return and the Resurrection",
      "verse": "Matt 24, Dan 12, Rev 21",
      "desc": "Jesus returns to earth from heaven and the dead are raised to life! Jesus judges, and Yahweh's redeemed family graciously receive everlasting life, the others are justly thrown into the lake of fire",
      "unpack": "At Pentecost God pours out his Holy Spirit on the disciples and reverses the division of Babel as the good news of Jesus is heard in many languages.",
      "front": "../discovery/cards/front/7-7-jesus-return-and-the-resurrection.webp",
      "back": "../discovery/cards/back/7-7-jesus-return-and-the-resurrection.webp",
      "reveal": "../discovery/cards/mystery/7-7-jesus-return-and-the-resurrection.webp",
      "demoOrder": 13,
      "bibleRef": "Matt 24, Dan 12, Rev 21",
      "opener": "Jesus returns from heaven, raises the dead, and brings final justice and everlasting life.",
      "p1": "The long wait finally ends as Jesus returns to earth from heaven in power and glory. At his word, [[the-resurrection-of-the-dead|the resurrection of the dead]] takes place — every person who has ever lived is raised to stand before the true King. Jesus judges the world with complete fairness: Yahweh's redeemed family graciously receive everlasting life, while those who clung to rebellion are justly cast into the lake of fire.",
      "p2": "Right from Eden, Yahweh promised that evil, death, and the serpent would not have the final word over his good creation. Now every wrong is put right, every enemy is defeated forever, and death itself is finally swept away.",
      "closingBeat": "With judgement complete and Yahweh's family raised to new life, what kind of home awaits them next?"
    },
    {
      "id": "7-8",
      "n": 52,
      "period": 7,
      "number": 8,
      "title": "The New Jerusalem",
      "verse": "Revelation 21-22",
      "desc": "Heaven and earth are reunited! Yahweh’s redeemed family is clothed in glory as a new Jerusalem to live, image, and rule with Him and spread His kingdom throughout all creation forever",
      "unpack": "Jesus returns to raise the dead and judge the world and the story finishes where God's plan began: heaven and earth are reunited, and God's redeemed family lives and rules with him forever in the New Jerusalem.",
      "front": "../discovery/cards/front/7-8-the-new-jerusalem.webp",
      "back": "../discovery/cards/back/7-8-the-new-jerusalem.webp",
      "reveal": "../discovery/cards/mystery/7-8-the-new-jerusalem.webp"
    }
  ],
  "DEMO_REVEAL_ORDER": [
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
  "GODS_PLAN_TEASER": "What could possibly have come before Yahweh created everything?",
  "JOURNAL_THREADS": [
    {
      "id": "gods-name",
      "name": "God's Name",
      "totalLayers": 3,
      "order": 1
    },
    {
      "id": "gods-dwelling",
      "name": "God's Dwelling / Temple",
      "totalLayers": 5,
      "order": 2
    },
    {
      "id": "son-of-god",
      "name": "Son of God",
      "totalLayers": 3,
      "order": 3
    },
    {
      "id": "substitute-lamb",
      "name": "Substitute / Lamb",
      "totalLayers": 5,
      "order": 4
    },
    {
      "id": "covenant-exile",
      "name": "Covenant & Exile",
      "totalLayers": 4,
      "order": 5
    },
    {
      "id": "blessing-nations",
      "name": "Blessing to All Nations",
      "totalLayers": 5,
      "order": 6
    },
    {
      "id": "standalone",
      "name": "Standalone",
      "totalLayers": null,
      "order": 7
    }
  ],
  "DISCOVERY_TERMS": [
    {
      "id": "yahweh",
      "cardId": "1-2",
      "revealNum": 1,
      "label": "Yahweh",
      "threadId": "gods-name",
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
      "id": "god-s-mountain",
      "cardId": "1-2",
      "revealNum": 1,
      "label": "God's mountain",
      "threadId": "gods-dwelling",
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
      "id": "son-of-god",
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
      "id": "passover-lamb",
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
      "id": "temple",
      "cardId": "4-4",
      "revealNum": 4,
      "label": "Temple",
      "threadId": "gods-dwelling",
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
      "id": "crushing-the-serpent",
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
      "id": "the-lord",
      "cardId": "6-1",
      "revealNum": 6,
      "label": "the Lord",
      "threadId": "gods-name",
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
      "id": "immanuel",
      "cardId": "6-1",
      "revealNum": 6,
      "label": "Immanuel",
      "threadId": "gods-dwelling",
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
      "id": "exile",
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
      "id": "kinsman-redeemer",
      "cardId": "3-4",
      "revealNum": 8,
      "label": "kinsman-redeemer",
      "threadId": "blessing-nations",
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
      "id": "suffering-servant",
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
      "id": "clean-and-unclean",
      "cardId": "7-4",
      "revealNum": 10,
      "label": "clean and unclean",
      "threadId": "blessing-nations",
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
      "id": "blessing-for-all-nations",
      "cardId": "1-7",
      "revealNum": 11,
      "label": "blessing for all nations",
      "threadId": "blessing-nations",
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
      "id": "gentile-deliverer",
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
      "id": "the-resurrection-of-the-dead",
      "cardId": "7-7",
      "revealNum": 13,
      "label": "the resurrection of the dead",
      "threadId": "standalone",
      "threadName": "Standalone",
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
      "id": "i-am-yahweh-your-god",
      "cardId": "2-3",
      "revealNum": 14,
      "label": "I am Yahweh, your God",
      "threadId": "gods-name",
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
      "id": "covenant",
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
    }
  ]
};
