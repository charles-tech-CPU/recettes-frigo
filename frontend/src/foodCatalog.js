// Catalogue des aliments proposes a l'ajout dans le frigo, par categorie (cles de
// CATEGORIES). Une ligne par aliment, champs separes par "|" :
//
//   Nom | emoji | nom anglais | unite par defaut | synonymes (separes par ",")
//
// - emoji : choisit l'icone Fluent Emoji affichee (foodIcons.js) ; sans emoji, ou avec
//   une simple pastille de couleur (🟤, 🟡...), c'est l'icone de la categorie (CategoryIcon)
// - nom anglais : nom d'ingredient TheMealDB, sert aussi a la recherche ("zucchini"...)
// - unite vide : celle de la categorie (DEFAULT_UNIT_BY_CATEGORY)
// - synonymes : mots supplementaires pour la recherche ("patate", "zucchini"...)
//
// Les noms deja utilises avant ce catalogue (Carottes, Œufs, Pâtes...) sont
// conserves tels quels : le backend les traduit pour chercher des recettes.

const RAW = {
  legumes: `
    Ail|🧄|Garlic||gousse
    Ail des ours|🌿|Wild Garlic Leaves|botte
    Artichaut|🌿|||
    Asperges|🌿|Asparagus|botte
    Asperges blanches|🌿|White Asparagus|botte
    Aubergine|🍆|Aubergine||eggplant
    Avocat|🥑|Avocado
    Betterave||Beetroot
    Blettes|🥬||botte|bette
    Brocoli|🥦|Broccoli
    Carottes|🥕|Carrots
    Céleri|🥬|Celery||celeri branche
    Céleri-rave||Celeriac
    Champignons|🍄|Mushrooms|g
    Champignons de Paris|🍄|Chestnut Mushroom|g
    Cèpes|🍄|Wild Mushrooms|g|bolet
    Girolles|🍄|Wild Mushrooms|g|chanterelle
    Pleurotes|🍄|Oyster Mushrooms|g
    Shiitakés|🍄|Shiitake Mushrooms|g
    Champignons noirs|🍄|Wood Ear Mushrooms|g
    Chou|🥬|Cabbage
    Chou blanc|🥬|White Cabbage
    Chou rouge|🥬|Red Cabbage
    Chou de Milan|🥬|Savoy Cabbage|
    Chou pointu|🥬|Hispi (sweetheart) Cabbage
    Chou chinois|🥬|Chinese Cabbage||napa
    Chou kale|🥬|Kale|g|chou frise
    Choux de Bruxelles|🥬|Brussels Sprouts|g
    Chou-fleur|🥦|||cauliflower
    Brocoli violet|🥦|Purple Sprouting Broccoli
    Pak choï|🥬|Pak Choi||bok choy
    Citrouille|🎃|Pumpkin
    Potiron|🎃|Pumpkin
    Potimarron|🎃|Pumpkin
    Courge|🎃|Squash
    Courge butternut|🎃|Butternut Squash|
    Concombre|🥒|Cucumber
    Courgette|🥒|Courgettes||zucchini
    Cresson|🌿||botte
    Échalotes|🧅|Shallots
    Endives|🥬|||chicon
    Épinards|🥬|Spinach|g
    Fenouil|🌿|Fennel Bulb
    Fèves|🫛|Broad Beans|g
    Gingembre|🫚|Ginger
    Haricots verts|🫛|Green Beans|g
    Haricots plats|🫛|Runner Beans|g
    Pois gourmands|🫛|Snow Peas|g|mange-tout
    Laitue|🥬|Lettuce
    Salade|🥬|Lettuce||laitue
    Salade iceberg|🥬|Iceberg Lettuce
    Sucrine|🥬|Little Gem Lettuce
    Roquette|🌿|Rocket|g
    Mâche|🌿||g
    Jeunes pousses|🌿|Baby Lettuce Leaves|g|mesclun
    Maïs|🌽|Sweetcorn
    Épi de maïs|🌽|Sweetcorn
    Navets|🥔|Turnips
    Rutabaga||Swede
    Oignons|🧅|Onions
    Oignons rouges|🧅|Red Onions
    Oignons jaunes|🧅|Yellow Onion
    Oignons nouveaux|🧅|Spring Onions|botte|cebette,ciboule
    Panais||Parsnips
    Patate douce|🍠|Sweet Potatoes
    Petits pois|🫛|Peas|g
    Piment|🌶️|Chilli
    Piment rouge|🌶️|Red Chilli
    Piment vert|🌶️|Green Chilli
    Piment jalapeño|🌶️|Jalapeno
    Piment oiseau|🌶️|Birds-eye Chillies
    Poireau|🥬|Leek
    Poivron|🫑|Mixed peppers
    Poivron rouge|🫑|Red Pepper
    Poivron vert|🫑|Green Pepper
    Poivron jaune|🫑|Yellow Pepper
    Pommes de terre|🥔|Potatoes||patate
    Pommes de terre grenailles|🥔|New Potatoes|g|patate
    Pommes de terre à purée|🥔|Floury Potatoes|g|patate
    Radis|🌱|Radish|botte
    Radis blanc (daikon)||Radish
    Salsifis||
    Topinambours||Jerusalem Artichokes|g
    Tomates|🍅|Tomatoes
    Tomates cerises|🍅|Cherry Tomatoes|g
    Tomates cœur de bœuf|🍅|Beef tomatoes
    Tomates grappe|🍅|Vine Tomatoes
    Tomates allongées|🍅|Plum Tomatoes||roma
    Pousses de soja|🌱|Bean Sprouts|g|germes
    Pousses de bambou|🎋|Bamboo Shoot|g
    Manioc||Cassava||yuca
    Igname||White Yam
    Taro||
    Châtaignes d'eau||Water Chestnut|g
    Galanga|🫚|Galangal
    Raifort frais||Horseradish
  `,

  fruits: `
    Abricots|🍑|Apricot
    Ananas|🍍|||pineapple
    Banane|🍌|Banana
    Banane plantain|🍌|
    Cassis|🫐||g
    Cerises|🍒|Cherry|g
    Châtaignes|🌰|Chestnuts|g|marrons
    Citron|🍋|Lemon
    Citron non traité|🍋|Unwaxed Lemon
    Citron vert|🍋|Lime
    Clémentines|🍊|||mandarine
    Coing|🍐||
    Dattes|🌴|Medjool Dates|g
    Figues|🟣|Figs
    Fraises|🍓|Strawberries|g
    Framboises|🍓|Raspberries|g
    Fruits de la passion||Passion Fruit Pulp||maracuja
    Grenade||Pomegranate
    Groseilles|🍒|Redcurrants|g
    Kaki|🟠||
    Kiwi|🥝||
    Litchis|🔴||
    Mandarine|🍊||
    Mangue|🥭|Mango
    Melon|🍈||
    Mirabelles|🟡||g
    Myrtilles|🫐|Blueberries|g
    Mûres|🫐|Blackberries|g
    Nectarines|🍑|Peaches
    Noix de coco|🥥|Shredded Coconut
    Orange|🍊|Orange
    Pamplemousse|🍊|Grapefruit
    Papaye||
    Pastèque|🍉||
    Pêches|🍑|Peaches
    Poires|🍐|Pears
    Pomme|🍎|Apples
    Pomme verte|🍏|Bramley Apples||granny
    Pommes à cuire|🍎|Apples
    Prunes|🟣||
    Raisin|🍇||
    Rhubarbe||Rhubarb|g
  `,

  viandes: `
    Agneau|🍖|Lamb
    Gigot d'agneau|🍖|Lamb Leg
    Côtelettes d'agneau|🍖|Lamb Loin Chops|pièce
    Épaule d'agneau|🍖|Lamb Shoulder
    Souris d'agneau|🍖|Lamb Shanks|pièce
    Agneau haché|🍖|Lamb Mince
    Bacon|🥓|Bacon|tranche
    Lardons|🥓|Bacon lardon
    Poitrine fumée|🥓|Streaky Bacon
    Poitrine de porc|🥓|Pork belly slices
    Pancetta|🥓|Streaky Bacon
    Blanc de poulet|🍗|Chicken Breast||filet de poulet
    Poulet|🍗|Chicken
    Cuisse de poulet|🍗|Chicken Legs|pièce
    Hauts de cuisse de poulet|🍗|Chicken Thighs|pièce
    Pilons de poulet|🍗|Chicken drumsticks|pièce
    Ailes de poulet|🍗|Chicken Wings|pièce
    Poulet haché|🍗|Chicken
    Foies de volaille|🍗|Chicken Liver
    Pintade|🍗||
    Caille|🍗||pièce
    Bœuf|🥩|Beef
    Bœuf haché|🥩|Minced Beef||viande hachee
    Steak haché|🍔|Ground Beef|pièce
    Steak|🥩|Sirloin steak|pièce
    Entrecôte|🥩|Sirloin steak|pièce
    Faux-filet|🥩|Sirloin steak|pièce
    Filet de bœuf|🥩|Beef Fillet
    Bavette|🥩|Beef Flank Steak|pièce
    Onglet|🥩|Skirty Steak|pièce
    Bœuf à braiser|🥩|Chuck Roast||bourguignon,paleron
    Rôti de bœuf|🥩|Beef Fillet
    Jarret de bœuf|🥩|Beef Shin
    Plat de côtes|🥩|Mixed Beef Cuts
    Poitrine de bœuf|🥩|Beef Brisket
    Queue de bœuf|🥩|Oxtail
    Veau|🥩|Veal
    Escalope de veau|🥩|Veal|pièce
    Dinde|🦃|Turkey
    Escalope de dinde|🦃|Turkey|pièce
    Dinde hachée|🦃|Turkey Mince
    Canard|🦆|Duck
    Magret de canard|🦆|Duck|pièce
    Cuisses de canard|🦆|Duck Legs|pièce|confit
    Graisse de canard|🦆|Duck Fat
    Lapin|🍖||
    Chevreau|🍖|Goat Meat
    Porc|🐖|Pork
    Côtes de porc|🥩|Pork Chops|pièce
    Échine de porc|🥩|Pork Shoulder
    Rôti de porc|🥩|Pork Shoulder
    Filet mignon de porc|🥩|Pork Tenderloin
    Travers de porc|🍖|Pork Back Ribs||ribs
    Porc haché|🥩|Minced Pork|g|chair a saucisse
    Jarret de porc|🍖|Pork knuckle
    Joues de porc|🥩|Pork
    Pieds de porc|🍖|
    Jambon|🍖|Ham|tranche|jambon blanc
    Jambon cru|🍖|Prosciutto|tranche
    Jambon de Parme|🍖|Parma Ham|tranche
    Jambon Serrano|🍖|Serrano Ham|tranche
    Jambon ibérique|🍖|jamón ibérico|tranche
    Jambon fumé|🍖|Ham|tranche
    Blanc de dinde|🦃|Turkey Ham|tranche
    Chorizo|🌭|Chorizo
    Saucisse|🌭|Sausages|pièce
    Saucisses de Toulouse|🌭|Sausages|pièce
    Saucisses de Strasbourg|🌭|German Sausages|pièce|knacki
    Saucisse de Morteau|🌭|Kielbasa|pièce
    Saucisses italiennes|🌭|Italian Fennel Sausages|pièce
    Merguez|🌭|Sausages|pièce
    Chipolatas|🌭|Sausages|pièce
    Andouillette|🌭||pièce
    Boudin noir|🌭|Black Pudding|pièce
    Boudin blanc|🌭||pièce
    Saucisson sec|🌭|Kabanos Sausages|pièce
    Salami|🍕||tranche
    Rillettes|🫙||
    Pâté|🫙||
    Foie gras|🫙||
    Rognons|🍖|Lamb Kidney
    Tripes|🍖|Tripe
    Corned-beef|🥫|Corned Beef|boîte
    Viande de kebab|🥙|Doner Meat
    Cuisses de grenouille|🐸|
    Saindoux|🧈|Lard
  `,

  poissons: `
    Anchois|🐟|Anchovy Fillet
    Bar|🐟|Sea Bass||loup
    Filets de bar|🐟|Sea Bass Fillets|pièce
    Cabillaud|🐟|Cod
    Dos de cabillaud|🐟|Cod|pièce
    Colin|🐟|Hake||merlu
    Églefin|🐟|Haddock
    Haddock fumé|🐟|Smoked Haddock
    Daurade|🐟|Snapper Fish|pièce|dorade
    Rouget|🐟|Red Snapper|pièce
    Poisson blanc|🐟|White Fish Fillets
    Lieu noir|🐟|White Fish
    Merlan|🐟|White Fish
    Hareng|🐟|Herring
    Lotte|🐟|Monkfish
    Maquereau|🐟|Mackerel
    Morue|🐟|Salt Cod||cabillaud sale
    Sardines|🐟|Sardines
    Sardines à l'huile|🥫|Pilchards|boîte
    Saumon|🐟|Salmon
    Pavé de saumon|🐟|Salmon|pièce
    Saumon fumé|🐟|Smoked Salmon|tranche
    Sole|🐟||
    Thon|🐟|Tuna|boîte|thon en boite
    Thon frais|🐟|Tuna|g
    Truite|🐟|Trout
    Truite arc-en-ciel|🐟|Rainbow Trout
    Truite fumée|🐟||tranche
    Barramundi|🐟|barramundi
    Surimi|🦀||pièce
    Crabe|🦀|
    Crevettes|🦐|Prawns
    Gambas|🦐|King Prawns|pièce
    Crevettes tigrées|🦐|Tiger Prawns
    Crevettes grises|🦐|Shrimp
    Crevettes séchées|🦐|Dried Shrimp
    Calamars|🦑|Squid||encornets
    Petits calamars|🦑|Baby Squid
    Poulpe|🐙||
    Seiche|🦑||
    Moules|🦪|Mussels
    Huîtres|🦪|Oysters|pièce
    Palourdes|🦪|Clams
    Bulots|🐚|Conchs
    Coquilles Saint-Jacques|🐚||pièce|noix de saint-jacques
    Homard|🦞|Lobster|pièce
    Langoustines|🦞||pièce
    Œufs de saumon|🟠||
    Tarama|🫙||
  `,

  laitiers: `
    Beurre|🧈|Butter
    Beurre doux|🧈|Unsalted Butter
    Beurre demi-sel|🧈|Salted Butter
    Beurre végétal|🧈|Vegan Butter||margarine
    Ghee|🧈|Ghee
    Crème|🥛|Cream|cl
    Crème fraîche|🥛|Creme Fraiche|cl
    Crème liquide|🥛|Single Cream|cl
    Crème fleurette|🥛|Whipping Cream|cl|creme entiere
    Crème épaisse|🥛|Double Cream|cl
    Crème aigre|🥛|Sour Cream|cl
    Lait|🥛|Milk|L
    Lait entier|🥛|Whole Milk|L
    Lait demi-écrémé|🥛|Semi-skimmed Milk|L
    Lait ribot|🥛|Buttermilk|L|babeurre
    Lait de soja|🥛|Soya Milk|L
    Lait d'amande|🥛|Almond Milk|L
    Lait d'avoine|🥛||L
    Lait concentré non sucré|🥫|Condensed Milk|boîte
    Œufs|🥚|Eggs|pièce|oeuf
    Blancs d'œufs|🥚|Egg White|pièce
    Jaunes d'œufs|🥚|Egg Yolks|pièce
    Yaourt|🥣|Yogurt|pièce|yogourt
    Yaourt nature|🥣|Natural Yoghurt|pièce
    Yaourt grec|🥣|Greek Yogurt|pièce
    Skyr|🥣|Greek Yogurt|pièce
    Fromage blanc|🥣|Fromage Frais|g
    Faisselle|🥣|Fromage Frais|pièce
    Petits-suisses|🥣|Fromage Frais|pièce
    Crème dessert|🍮|Vanilla Custard|pièce
    Fromage|🧀|Cheese
    Fromage râpé|🧀|Shredded Monterey Jack Cheese|g|gruyere rape
    Fromage en tranches|🧀|Cheese Slices|tranche
    Fromage à tartiner|🧀|Cream Cheese|g|philadelphia,st moret
    Fromage à raclette|🧀|Cheese Slices|g
    Emmental|🧀|Emmentaler Cheese
    Gruyère|🧀|Gruyère
    Comté|🧀|Gruyère
    Beaufort|🧀||
    Cheddar|🧀|Cheddar Cheese
    Cheddar affiné|🧀|Mature Cheddar
    Mozzarella|🧀|Mozzarella
    Burrata|🧀|Mozzarella Balls|pièce
    Feta|🧀|Feta
    Parmesan|🧀|Parmesan||parmigiano
    Pecorino|🧀|Pecorino
    Ricotta|🧀|Ricotta
    Mascarpone|🧀|Mascarpone
    Fromage de chèvre|🧀|Goats Cheese||buche
    Brie|🧀|Brie
    Camembert|🧀|Brie
    Coulommiers|🧀|Brie
    Roquefort|🧀|Stilton Cheese
    Bleu d'Auvergne|🧀|Stilton Cheese
    Gorgonzola|🧀|Stilton Cheese
    Reblochon|🧀||
    Tomme|🧀||
    Saint-Nectaire|🧀||
    Munster|🧀||
    Morbier|🧀||
    Mimolette|🧀||
    Gouda|🧀|Gouda Cheese
    Édam|🧀||
    Manchego|🧀|manchego
    Halloumi|🧀||
    Paneer|🧀|Paneer
    Fromage suisse|🧀|Emmentaler Cheese
  `,

  feculents: `
    Riz|🍚|Rice
    Riz basmati|🍚|Basmati Rice
    Riz thaï|🍚|Jasmine Rice||jasmin
    Riz complet|🍚|Brown Rice
    Riz arborio|🍚|Paella Rice||risotto
    Riz à sushi|🍚|Sushi Rice
    Riz rond|🍚|Rice||riz au lait
    Riz gluant|🍚|Sushi Rice
    Pâtes|🍝|Penne Pasta
    Spaghetti|🍝|Spaghetti
    Penne|🍝|Penne Rigate
    Farfalle|🍝|Farfalle||papillons
    Tagliatelles|🍝|Tagliatelle
    Fettuccine|🍝|Fettuccine
    Linguine|🍝|Linguine Pasta
    Macaronis|🍝|Macaroni
    Coquillettes|🍝|Macaroni
    Rigatoni|🍝|Rigatoni
    Paccheri|🍝|Paccheri Pasta
    Pappardelle|🍝|Pappardelle Pasta
    Feuilles de lasagne|🍝|Lasagne Sheets
    Vermicelles|🍝|Vermicelli Pasta
    Raviolis|🥟||
    Gnocchis|🥔||
    Nouilles chinoises|🍜|Egg Noodles
    Nouilles de riz|🍜|Rice Noodles
    Nouilles udon|🍜|Udon Noodles
    Vermicelles de riz|🍜|Rice Vermicelli
    Couscous|🥣|Couscous||semoule de couscous
    Semoule|🥣|Semolina
    Boulgour|🥣|Bulgur Wheat
    Quinoa|🥣|Quinoa
    Polenta|🌽|Cornmeal
    Sarrasin|🌾|Buckwheat
    Freekeh|🌾|Freekeh
    Flocons d'avoine|🥣|Rolled Oats||porridge
    Lentilles|🫘|Lentils
    Lentilles vertes|🫘|French Lentils
    Lentilles corail|🫘|Toor Dal||dal
    Pois chiches|🫘|Chickpeas|boîte
    Haricots blancs|🫘|Cannellini Beans|boîte
    Haricots rouges|🫘|Kidney Beans|boîte
    Haricots noirs|🫘|Black Beans|boîte
    Haricots borlotti|🫘|Borlotti Beans|boîte|coco
    Haricots de Lima|🫘|Butter Beans|boîte
    Flageolets|🫘||boîte
    Pois cassés|🫘|Split Peas
    Haricots mungo|🫘|Mung Bean Sprouts
    Haricots pinto|🫘|Pinto Beans
    Pain|🍞|Bread|pièce
    Baguette|🥖|Baguette|pièce
    Pain de mie|🍞|White bread|tranche
    Pain complet|🍞|Wholegrain Bread|pièce
    Pain de seigle|🍞|Rye Bread|pièce
    Pain de campagne|🍞|Crusty Bread|pièce
    Pain rassis|🍞|Stale bread|pièce
    Pains burger|🍔|Sesame Seed Burger Buns|pièce|buns
    Petits pains|🥯|Bread Rolls|pièce
    Pain pita|🫓|Pita Bread|pièce
    Pain naan|🫓|Naan Bread|pièce
    Tortillas|🌯|Flour Tortilla|pièce|wraps
    Tortillas de maïs|🌮|Corn Tortillas|pièce
    Coquilles à tacos|🌮|Hard Taco Shells|pièce
    Ciabatta|🥖|Ciabatta|pièce
    Muffins anglais|🥯|English Muffins|pièce
    Biscottes|🍞|Toast|pièce
    Croissants|🥐||pièce
    Brioche|🍞||pièce
    Chapelure|🍞|Breadcrumbs
    Farine|🌾|Flour
    Farine T45|🌾|Plain Flour||farine blanche
    Farine à pain|🌾|Strong white bread flour
    Farine complète|🌾|Strong Wholemeal Flour
    Farine de sarrasin|🌾|Buckwheat Flour
    Farine de pois chiche|🌾|Chickpea Flour
    Farine de riz|🌾|Flour
    Farine de seigle|🌾|Flour
    Farine de maïs|🌽|Corn Flour
    Farine d'amande|🌾|Almond Flour
    Farine à gâteaux|🌾|Self-raising Flour
    Maïzena|🌽|Cornstarch||fecule de mais
    Fécule de pomme de terre|🥔|Potato Starch
    Pâte feuilletée|🥧|Puff Pastry|pièce
    Pâte brisée|🥧|Shortcrust Pastry|pièce
    Pâte filo|🥧|Filo Pastry|pièce
    Pâte à pizza|🍕||pièce
    Feuilles de riz|🍙|Rice Paper Sheets|pièce
    Feuilles de wonton|🥟|Wonton Skin|pièce
  `,

  epicerie: `
    Sucre|🍬|Sugar
    Sucre en poudre|🍬|Caster Sugar
    Sucre roux|🍬|Brown Sugar||cassonade
    Sucre muscovado|🍬|Muscovado Sugar
    Sucre glace|🍬|Icing Sugar
    Sucre vanillé|🍬|vanilla sugar|sachet
    Sucre de coco|🍬|Coco Sugar
    Miel|🍯|Honey
    Sirop d'érable|🍁|Maple Syrup|cl
    Sirop de sucre de canne|🍯|Golden Syrup|cl
    Mélasse|🍯|Molasses|cl
    Confiture|🫙|Jam|pièce
    Confiture d'abricots|🫙|Apricot Jam|pièce
    Confiture de framboises|🫙|Raspberry Jam|pièce
    Confiture de prunes|🫙|Plum Jam|pièce
    Confiture de cassis|🫙|Blackcurrant Jam|pièce
    Pâte à tartiner|🫙|Nutella|pièce|nutella
    Beurre de cacahuète|🥜|Peanut Butter|pièce
    Dulce de leche|🫙|Dulce de leche|pièce|confiture de lait
    Chocolat|🍫|Dark Chocolate
    Chocolat noir|🍫|Dark Chocolate
    Chocolat au lait|🍫|Milk Chocolate
    Chocolat blanc|🍫|White Chocolate
    Chocolat pâtissier|🍫|Plain Chocolate
    Pépites de chocolat|🍫|Chocolate Chips
    Cacao en poudre|🍫|Cocoa Powder
    Levure|🧁|Baking Powder|sachet|levure chimique
    Levure boulangère|🍞|Fast action yeast|sachet
    Bicarbonate de soude|🧂|Bicarbonate Of Soda
    Gélatine|🍮|Gelatine Leafs|sachet
    Extrait de vanille|🍦|Vanilla Extract|c. à café
    Extrait d'amande|🍦|Almond Extract|c. à café
    Eau de fleur d'oranger|💧|Orange Blossom Water|cl
    Eau de rose|🌹|Rose water|cl
    Colorant alimentaire|🎨|Red Food Colouring|c. à café
    Amandes|🌰|Almonds
    Poudre d'amandes|🌰|Ground Almonds
    Amandes effilées|🌰|Flaked Almonds
    Noix|🌰|Walnuts
    Noisettes|🌰|Shelled Hazelnuts
    Noix de cajou|🌰|Cashew Nuts
    Cacahuètes|🥜|Peanuts||arachides
    Pistaches|🌰|Pistachio
    Pignons de pin|🌰|Pine Nuts
    Noix de pécan|🌰|Pecan Nuts
    Noix de coco râpée|🥥|Desiccated Coconut
    Graines de sésame|🌾|Sesame Seed
    Graines de pavot|🌾|Poppy Seeds
    Graines (courge, tournesol)|🌻|Seeds
    Raisins secs|🍇|Raisins
    Raisins de Smyrne|🍇|Sultanas
    Abricots secs|🍑|Dried Apricots
    Pruneaux|🟣|Prunes
    Figues sèches|🟣|Figs
    Canneberges séchées|🍒|Dried cranberries|g|cranberries
    Cerises confites|🍒|Glace Cherry
    Écorces d'agrumes confites|🍊|Candied Peel
    Fruits secs|🍇|Dried Fruit
    Pâte d'amande|🌰|Marzipan
    Guimauves|🍡|Miniature Marshmallows|g|chamallow
    Caramel|🍮|Caramel
    Sauce caramel|🍮|Caramel Sauce|cl
    Crème anglaise|🍮|Custard|cl
    Concentré de tomate|🍅|Tomato Puree
    Coulis de tomate|🍅|Passata|cl|passata
    Tomates pelées|🥫|Canned Tomatoes|boîte|tomates en conserve
    Tomates concassées|🥫|Chopped Tomatoes|boîte
    Tomates séchées|🍅|Sun-Dried Tomatoes
    Lait de coco|🥥|Coconut Milk|cl
    Crème de coco|🥥|Coconut Cream|cl
    Lait concentré sucré|🥫|Sweetened Condensed Milk|boîte
    Bouillon|🧊|Bouillon Cubes|pièce|cube
    Bouillon de volaille|🧊|Chicken Stock Cube|pièce
    Bouillon de bœuf|🧊|Beef Stock Cubes|pièce
    Bouillon de légumes|🧊|Vegetable Stock Cube|pièce
    Fumet de poisson|🧊|Fish Stock|pièce
    Maïs en conserve|🌽|Sweetcorn|boîte
    Haricots blancs à la tomate|🥫|Baked Beans|boîte
    Cœurs de palmier|🥫||boîte
    Feuilles de vigne|🍃|Vine Leaves
    Biscuits|🍪|Digestive Biscuits|sachet|gateaux secs
    Biscuits au chocolat|🍪|Oreo Cream Biscuits|sachet
    Céréales|🥣|Rice Krispies||petit-dejeuner
    Muesli|🥣|Mixed Grain
    Chips|🥔|||
    Pop-corn|🍿|Toffee Popcorn
    Bretzels|🥨|Pretzels
    Tapioca|⚪|
    Agar-agar|🌿|Unflavoured Gelatin|sachet
  `,

  condiments: `
    Huile d'olive|🫒|Olive Oil|cl
    Huile d'olive vierge extra|🫒|Extra Virgin Olive Oil|cl
    Huile|🛢️|Vegetable Oil|cl|huile vegetale
    Huile de tournesol|🌻|Sunflower Oil|cl
    Huile de colza|🌼|Rapeseed Oil|cl
    Huile de sésame|🌾|Sesame Seed Oil|cl
    Huile d'arachide|🥜|Peanut Oil|cl
    Huile de coco|🥥||g
    Huile de truffe|🍄|Truffle Oil|cl
    Vinaigre|🍶|Vinegar|cl
    Vinaigre blanc|🍶|White Vinegar|cl
    Vinaigre balsamique|🍶|Balsamic Vinegar|cl
    Vinaigre de cidre|🍏|Cider Vinegar|cl
    Vinaigre de vin rouge|🍷|Red Wine Vinegar|cl
    Vinaigre de vin blanc|🥂|White Wine Vinegar|cl
    Vinaigre de riz|🍶|Rice Vinegar|cl
    Vinaigre de Xérès|🍶|Sherry vinegar|cl
    Vinaigrette|🥗|Vinaigrette Dressing|cl
    Moutarde|🟡|Mustard
    Moutarde de Dijon|🟡|Dijon Mustard
    Moutarde à l'ancienne|🟡|Wholegrain Mustard
    Ketchup|🍅|Tomato Ketchup|c. à soupe
    Mayonnaise|🥚|Mayonnaise
    Aïoli|🧄|Smoky Aïoli
    Sauce soja|🍶|Soy Sauce|c. à soupe
    Sauce soja foncée|🍶|Dark Soy Sauce|c. à soupe
    Nuoc-mâm|🐟|Fish Sauce|c. à soupe|sauce poisson
    Sauce huître|🦪|Oyster Sauce|c. à soupe
    Sauce hoisin|🫙|Hoisin Sauce|c. à soupe
    Sauce aigre-douce|🫙|Duck Sauce|c. à soupe
    Sauce aux prunes|🫙|Plum Sauce|c. à soupe
    Sauce chili douce|🌶️|sweet chilli sauce|c. à soupe
    Sauce sriracha|🌶️|Sriracha|c. à soupe
    Sauce piquante|🌶️|Tabasco Sauce|c. à café|tabasco
    Sauce pimentée|🌶️|Chilli Sauce|c. à soupe
    Sauce Worcestershire|🫙|Worcestershire Sauce|c. à café
    Sauce barbecue|🍖|Barbeque Sauce|c. à soupe
    Sauce tomate|🍅|Tomato Sauce
    Sauce salsa|🍅|Salsa
    Sauce enchilada|🌶️|Enchilada Sauce
    Chimichurri|🌿|Chimichurri sauce
    Pesto|🌿||
    Harissa|🌶️|Harissa Spice
    Pâte de piment|🌶️|Red Pepper Paste
    Gochujang|🌶️|Gochujang
    Doubanjiang|🌶️|Doubanjiang
    Pâte de curry rouge|🍛|Thai Red Curry Paste
    Pâte de curry vert|🍛|Thai Green Curry Paste
    Pâte de curry massaman|🍛|Massaman Curry Paste
    Pâte de curry Madras|🍛|Madras Paste
    Pâte de crevettes|🦐|Shrimp Paste
    Pâte de tamarin|🫙|Tamarind Paste
    Pâte ail-gingembre|🧄|Ginger Garlic Paste
    Miso|🫙||
    Tahini|🫙|Tahini||tahin,creme de sesame
    Mirin|🍶|Mirin|cl
    Câpres|🫒|Capers
    Cornichons|🥒|Dill Pickles||pickles
    Choucroute|🥬|Sauerkraut
    Olives noires|🫒|Black Olives
    Olives vertes|🫒|Green Olives
    Olives farcies|🫒|Green Olives
    Poivrons grillés|🫑|Roasted pepper|g
    Ail confit|🧄|Garlic
    Raifort|🫙|Horseradish
    Jus de citron|🍋|Lemon Juice|cl
    Jus de citron vert|🍋|Lime juice|cl
    Mélasse de grenade|🫙|Pomegranate Molasses|cl
    Sauce à l'ail|🧄|Garlic Sauce
  `,

  epices: `
    Sel|🧂|Salt
    Fleur de sel|🧂|Sea Salt
    Gros sel|🧂|Sea Salt
    Sel de céleri|🧂|Celery Salt
    Poivre|🧂|Black Pepper||poivre noir
    Poivre en grains|🧂|Peppercorns
    Poivre de Sichuan|🧂|Sichuan Pepper
    Poivre de Kampot|🧂|Peppercorns
    Piment d'Espelette|🌶️|Chilli Flakes
    Piment en flocons|🌶️|Red Chilli Flakes
    Piment de Cayenne|🌶️|Cayenne Pepper
    Piment en poudre|🌶️|Chilli Powder
    Piments séchés|🌶️|Dried Chillies
    Paprika|🌶️|Paprika
    Paprika fumé|🌶️|Smoked Paprika
    Cumin|🟤|Cumin
    Graines de cumin|🟤|Cumin Seeds
    Curry|🍛|Curry Powder
    Curcuma|🟡|Turmeric
    Gingembre en poudre|🫚|Ground Ginger
    Cannelle|🟤|Cinnamon
    Bâtons de cannelle|🟤|Cinnamon Stick|pièce
    Noix de muscade|🌰|Nutmeg
    Clous de girofle|🟤|Cloves
    Cardamome|🟢|Cardamom
    Anis étoilé|⭐|Star Anise||badiane
    Coriandre en graines|🟤|Coriander Seeds
    Fenugrec|🟡|Fenugreek
    Garam masala|🍛|Garam Masala
    Ras el hanout|🍛|Ras el hanout
    Cinq-épices|🍛|Chinese five spice powder
    Quatre-épices|🍛|Mixed Spice
    Épices à pain d'épices|🍪|Mixed Spice
    Mélange cajun|🌶️|Cajun
    Épices jerk|🌶️|Jerk
    Herbes de Provence|🌿|Italian Seasoning
    Safran|🟠|Saffron|pincée
    Sumac|🔴|Sumac
    Ail en poudre|🧄|Garlic Powder
    Oignon en poudre|🧅|
    Graines de moutarde|🟡|Mustard Seeds
    Graines de fenouil|🌿|Fennel Seeds
    Carvi|🌿|Caraway Seed
    Baies de genièvre|🫐|Juniper Berries
    Piment de la Jamaïque|🟤|Allspice
    Vanille|🍦|vanilla pod|pièce|gousse de vanille
    Basilic|🌿|Basil|botte
    Coriandre|🌿|Coriander|botte|cilantro
    Persil|🌿|Parsley|botte
    Ciboulette|🌿|Chives|botte
    Menthe|🌿|Mint|botte
    Menthe séchée|🌿|Dried Mint
    Aneth|🌿|Dill|botte
    Estragon|🌿|Tarragon Leaves|botte
    Cerfeuil|🌿||botte
    Romarin|🌿|Rosemary
    Thym|🌿|Thyme
    Laurier|🍃|Bay Leaf|pièce
    Sauge|🌿|Sage|botte
    Origan|🌿|Dried Oregano
    Marjolaine|🌿|Marjoram
    Sarriette|🌿|
    Citronnelle|🌿|Lemongrass|pièce
    Feuilles de combava|🍃|makrut lime leaves|pièce|kaffir
    Bouquet garni|🌿|Bouquet Garni|pièce
  `,

  boissons: `
    Eau|💧|Water|L
    Eau gazeuse|💧|Soda Water|L
    Jus d'orange|🧃|Orange Juice|L
    Jus de pomme|🧃||L
    Jus d'ananas|🧃|Pineapple Juice|L
    Jus de raisin|🧃||L
    Jus multifruits|🧃||L
    Nectar de pêche|🧃|Peach Juice|L
    Soda|🥤||L|cola
    Limonade|🥤||L
    Thé glacé|🥤||L
    Sirop|🧃||L|grenadine,menthe
    Sirop de gingembre|🧃|Ginger Cordial|cl
    Café|☕||g
    Thé|🍵||sachet
    Tisane|🍵||sachet|infusion
    Chocolat en poudre|☕|Cocoa|g
    Bière|🍺|Beer|pièce
    Bière brune|🍺|Stout|pièce
    Stout|🍺|Stout|pièce
    Cidre|🍾|Cider|pièce
    Vin rouge|🍷|Red Wine|pièce
    Vin blanc|🍷|White Wine|pièce
    Vin blanc sec|🍷|Dry White Wine|pièce
    Vin rosé|🍷||pièce
    Vin de cuisine|🍷|Cooking wine|cl
    Champagne|🍾||pièce
    Porto|🍷||cl
    Xérès|🍷|Sherry|cl
    Xérès sec|🍷|Dry sherry|cl
    Rhum|🥃|Rum|cl
    Rhum brun|🥃|Dark Rum|cl
    Rhum blanc|🥃|Light Rum|cl
    Cognac|🥃|Brandy|cl|brandy
    Calvados|🥃||cl
    Whisky|🥃||cl
    Vodka|🍸||cl
    Gin|🍸||cl
    Grand Marnier|🍸|Grand Marnier|cl
    Pastis|🥃||cl
    Saké|🍶|Sake|cl
    Vin de riz|🍶|Shaoxing Wine|cl|shaoxing
    Vin de riz (cuisine)|🍶|Rice wine|cl
  `,

  surgeles: `
    Petits pois surgelés|🫛|Frozen Peas
    Épinards surgelés|🥬|Spinach
    Haricots verts surgelés|🫛|Green Beans
    Brocolis surgelés|🥦|Broccoli
    Chou-fleur surgelé|🥦||
    Champignons surgelés|🍄|Mushrooms
    Légumes pour wok|🥦|Stir-fry Vegetables
    Poêlée de légumes|🥕|Vegetables
    Légumes grillés|🫑|Roasted Vegetables
    Herbes surgelées|🌿||
    Edamame|🫛|Soya Bean
    Frites surgelées|🍟|Fries
    Fruits rouges surgelés|🫐|Frozen Mixed Berries
    Crevettes surgelées|🦐|Raw Frozen Prawns
    Fruits de mer surgelés|🦐|Frozen Seafood mix
    Poisson pané|🐟|Fish fillet|pièce
    Filets de poisson surgelés|🐟|White Fish Fillets|pièce
    Nuggets de poulet|🍗||pièce
    Cordon bleu|🍗||pièce
    Steaks hachés surgelés|🍔|Ground Beef|pièce
    Pizza surgelée|🍕||pièce
    Plat préparé surgelé|🍱||pièce
    Nems|🌯|Egg Rolls|pièce
    Gyozas|🥟||pièce|raviolis chinois
    Glace|🍨|Ice Cream|L|creme glacee
    Sorbet|🍧||L
    Glaçons|🧊||sachet
    Pâte feuilletée surgelée|🥧|Puff Pastry|pièce
  `,

  autres: `
    Tofu|⬜|Tofu|g
    Tofu soyeux|⬜|Silken Tofu|g
    Tofu mariné|⬜|Marinated Tofu|g
    Tempeh|⬜|Tempeh|g
    Seitan|⬜||g
    Houmous|🫙|Hummus
    Falafels|🧆|Falafel
    Guacamole|🥑||
    Taboulé|🥗||
    Salade composée|🥗||
    Pizza|🍕||
    Quiche|🥧||
    Tarte|🥧||
    Soupe|🍲||
    Gaspacho|🍅||
    Plat préparé|🍱||
    Restes|🍲||
    Sandwich|🥪||
    Sushis|🍣||
    Purée|🥔||
    Compote|🍎||
    Gâteau|🍰||
    Crêpes|🥞||
    Pâte à crêpes|🥞||
    Mousse au chocolat|🍫||
    Lait infantile|🍼||
  `
}

function parseLine(line, categoryKey) {
  const [name, emoji, img, unit, aliases] = line.split('|').map(field => field?.trim() ?? '')
  return {
    name,
    categoryKey,
    emoji: emoji || null,
    img: img || null,
    unit: unit || null,
    aliases: aliases ? aliases.split(',').map(a => a.trim()).filter(Boolean) : []
  }
}

// { legumes: [{ name, categoryKey, emoji, img, unit, aliases }, ...], ... }
export const FOOD_CATALOG = Object.fromEntries(
  Object.entries(RAW).map(([categoryKey, block]) => [
    categoryKey,
    block
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => parseLine(line, categoryKey))
  ])
)

