// Interface translation. English text in the page is the key; product content is left as written.
import { site } from "./config.js";
const WORDS = `
Explore paintings, jewelry and objects for the home.|Découvrez des tableaux, des bijoux et des objets pour la maison.|اكتشف لوحات ومجوهرات وقطعاً للمنزل.
Jewelry|Bijoux|مجوهرات
Furniture|Mobilier|أثاث
Rugs|Tapis|سجاد
Textiles|Textiles|منسوجات
Lighting|Luminaires|إضاءة
Incense holders|Porte-encens|حوامل البخور
Studio selection|Sélection de l’atelier|مختارات الاستوديو
A guest collection. Maker credits are pending.|Collection invitée. Les noms des créateurs restent à confirmer.|مجموعة ضيفة. أسماء المبدعين قيد التأكيد.
Ochre and lilac shapes crossed by long cream lines.|Formes ocre et lilas traversées de longs traits crème.|أشكال مغرية وليلكية تتقاطع مع خطوط كريمية طويلة.
A pale sky above deep blue and violet silhouettes.|Un ciel clair au-dessus de silhouettes bleu nuit et violettes.|سماء فاتحة فوق ظلال زرقاء وبنفسجية داكنة.
A square canvas in cobalt and turquoise with golden accents.|Une toile carrée bleu cobalt et turquoise aux touches dorées.|لوحة مربعة بالأزرق الكوبالتي والفيروزي مع لمسات ذهبية.
Black button-front jacket with a collage of photographs.|Veste noire à boutons ornée d’un collage de photographies.|سترة سوداء بأزرار ومجموعة من الصور الفوتوغرافية.
Drop earrings with clusters of translucent beads on fine chains.|Boucles d’oreilles à grappes de perles translucides sur fines chaînes.|أقراط متدلية بعناقيد من الخرز الشفاف على سلاسل رفيعة.
Cream geometric earrings with textured gold-tone edges.|Boucles d’oreilles géométriques crème aux contours dorés texturés.|أقراط هندسية كريمية بحواف ذهبية اللون.
Slender gold-tone drops ending in white oval beads.|Boucles d’oreilles fines et dorées terminées par des perles blanches ovales.|أقراط رفيعة ذهبية اللون تنتهي بخرز أبيض بيضاوي.
Diamond-shaped earrings in teal, mustard and warm brown.|Boucles d’oreilles en losange bleu canard, moutarde et brun.|أقراط معينية بالأزرق المخضر والأصفر الخردلي والبني.
A pale wood workbench with an attached round seat and vise.|Établi en bois clair avec siège rond intégré et étau.|منضدة عمل خشبية فاتحة بمقعد دائري متصل وملزمة.
A dining table with a wide top and a naturally uneven edge.|Table de repas à large plateau et bord naturel irrégulier.|طاولة طعام بسطح عريض وحافة طبيعية غير منتظمة.
A blue floral rug with a dark border and pale fringe.|Tapis bleu à motifs floraux, bordure sombre et franges claires.|سجادة زرقاء بنقوش زهرية وإطار داكن وهدب فاتح.
A vivid orange rug with a central medallion and intricate border.|Tapis orange vif à médaillon central et bordure finement dessinée.|سجادة برتقالية زاهية بزخرفة وسطية وإطار دقيق.
An ivory rug with a delicate tonal pattern.|Tapis ivoire aux motifs délicats ton sur ton.|سجادة عاجية بنقوش هادئة متقاربة اللون.
Three patterned cushions in charcoal, sand and brick red.|Trois coussins à motifs gris anthracite, sable et rouge brique.|ثلاث وسائد منقوشة بالفحمي والرملي والأحمر القرميدي.
A pair of lamps with carved figures and cylindrical cream shades.|Paire de lampes à figures sculptées et abat-jour cylindriques crème.|مصباحان بقاعدتين منحوتتين وغطاءين أسطوانيين بلون كريمي.
A sculptural spiral lamp with a softly striped shade.|Lampe à pied sculptural en spirale et abat-jour finement rayé.|مصباح بقاعدة لولبية منحوتة وغطاء مخطط بخطوط رفيعة.
A dark faceted lamp base under a wide white shade.|Lampe à pied sombre facetté et large abat-jour blanc.|مصباح بقاعدة داكنة متعددة الأوجه وغطاء أبيض عريض.
A round speckled tray with matching incense and match holders.|Plateau rond moucheté avec porte-encens et pot à allumettes assortis.|صينية مستديرة منقطة مع حامل بخور ووعاء لأعواد الثقاب.
A sculpted face holds an incense stick above a long tray.|Un visage sculpté tient un bâton d’encens au-dessus d’un plateau allongé.|وجه منحوت يحمل عود بخور فوق صينية طويلة.
A low, wave-shaped incense holder in warm ivory.|Porte-encens bas en forme de vague, couleur ivoire.|حامل بخور عاجي منخفض على شكل موجة.
A group of round sculpted faces in glossy and metallic tones.|Ensemble de visages ronds sculptés aux reflets brillants et métalliques.|مجموعة وجوه مستديرة منحوتة بدرجات لامعة ومعدنية.
A small vase and a hand-shaped dish with orange marbling.|Petit vase et coupelle en forme de mains aux marbrures orange.|مزهرية صغيرة وصحن على شكل يدين بتموجات رخامية برتقالية.
Broad terracotta, cream and charcoal curves on a rectangular rug.|Tapis rectangulaire aux larges courbes terracotta, crème et anthracite.|سجادة مستطيلة بمنحنيات طينية وكريمية وفحمية واسعة.
An irregular rug with rippling bands of rainbow color.|Tapis aux contours libres et aux vagues multicolores.|سجادة غير منتظمة الحواف بتموجات بألوان قوس قزح.
A freeform rug with concentric waves of amber and orange.|Tapis organique aux vagues concentriques ambre et orange.|سجادة حرة الشكل بموجات متداخلة باللونين الكهرماني والبرتقالي.
Clothing|Vêtements|ملابس
Tableaux|Tableaux|لوحات
Relaxed clothing in natural cloth.|Des vêtements décontractés en tissu naturel.|ملابس مريحة من أقمشة طبيعية.
Warm abstract tableaux for everyday rooms.|Des tableaux abstraits aux tons chauds pour la maison.|لوحات تجريدية دافئة للمنزل.
A relaxed natural-cloth shirt.|Chemise ample en tissu naturel.|قميص فضفاض من نسيج طبيعي.
A warm abstract tableau for a quiet room.|Un tableau abstrait aux tons chauds pour une pièce calme.|لوحة تجريدية بألوان دافئة لغرفة هادئة.
A sculptural ceramic vase with a soft loop silhouette.|Vase en céramique à la silhouette arrondie.|مزهرية خزفية ذات انحناءة دائرية.
Unknown creator|Créateur inconnu|مبدع غير معروف
A place for independent printmakers and ceramicists.|Un espace pour les créateurs d’affiches et les céramistes indépendants.|مساحة لفناني الطباعة والخزف المستقلين.
Explore the collection by studio. Each piece links to the artist and their other work.|Explorez la collection par atelier. Chaque pièce vous mène à l’artiste et à ses autres œuvres.|تصفّح المجموعة حسب الورشة. تقودك كل قطعة إلى الفنان وأعماله الأخرى.
Demo form. Your message stays on this page. No email is sent.|Formulaire de démonstration. Votre message reste sur cette page. Aucun e-mail ne sera envoyé.|نموذج تجريبي. تبقى رسالتك هنا ولا يُرسل أي بريد إلكتروني.
Message|Message|الرسالة
Preview message|Prévisualiser le message|معاينة الرسالة
Preview only|Aperçu uniquement|معاينة فقط
Can I place a real order?|Puis-je passer une vraie commande ?|هل يمكنني تقديم طلب حقيقي؟
Checkout only records a simulation in this browser. There is no payment or delivery.|La commande est simulée dans ce navigateur. Aucun paiement ni livraison.|يُسجل الطلب كتجربة داخل هذا المتصفح فقط. لا دفع ولا توصيل.
How are prices calculated?|Comment sont calculés les prix ?|كيف تحسب الأسعار؟
Prices are set in euros. Dirham amounts use a fixed demo rate.|Les prix sont fixés en euros. Les montants en dirhams utilisent un taux fixe de démonstration.|الأسعار باليورو وتعتمد مبالغ الدرهم على سعر صرف تجريبي ثابت.
Where are my favorites?|Où sont mes favoris ?|أين أجد مفضلاتي؟
Use the heart in the header. Saved pieces stay in this browser.|Cliquez sur le cœur en haut de page. Les pièces enregistrées restent dans ce navigateur.|اضغط على القلب أعلى الصفحة. تبقى القطع المحفوظة في هذا المتصفح.
Page not found|Page introuvable|الصفحة غير موجودة
This address does not match a page.|Aucune page ne correspond à cette adresse.|لا توجد صفحة بهذا العنوان.
Design system|Système de design|نظام التصميم
Buttons and fields|Boutons et champs|الأزرار والحقول

Sizes (comma separated)|Tailles (séparées par des virgules)|المقاسات (افصل بينها بفاصلة إنجليزية)
Prints inspired by the coast.|Affiches inspirées du littoral.|مطبوعات مستوحاة من الساحل.
Small objects, shaped by hand.|Petits objets façonnés à la main.|قطع صغيرة مصنوعة يدوياً.
A print of layered waves.|Une affiche aux vagues superposées.|مطبوعة لأمواج متراكبة.
An illustrated harbour poster.|Une affiche illustrée du port.|ملصق مصوّر للميناء.
A small ceramic dish.|Une petite coupelle en céramique.|صحن خزفي صغير.
A geometric sunrise print.|Un lever de soleil géométrique.|مطبوعة هندسية لشروق الشمس.
A hand-thrown ceramic cup.|Une tasse en céramique tournée à la main.|كوب خزفي مشكّل باليد.
An illustrated wall calendar.|Un calendrier mural illustré.|تقويم جداري مصوّر.
Local demo only. Use fictional details. No email is sent.|Démo locale. Utilisez des données fictives. Aucun e-mail ne sera envoyé.|تجربة محلية. استخدم بيانات وهمية. لن تُرسل أي رسالة.
Chart type|Type de graphique|نوع الرسم
Pie|Circulaire|دائري
Donut|Anneau|حلقي
Bar|Barres|أعمدة
Line|Courbe|خطي
Area|Aires|مساحي
Overview|Vue d’ensemble|نظرة عامة

Demo marketplace · DH prices are estimates.|Boutique démo · Prix en DH indicatifs.|متجر تجريبي · الأسعار بالدرهم تقريبية.
About|À propos|من نحن
FAQ|FAQ|أسئلة شائعة
Contact|Contact|تواصل معنا
The art of living,|L’art de vivre,|فن العيش،
handmade.|fait main.|بصنع اليد.
Discover original prints and handmade ceramics from independent artists.|Découvrez les affiches originales et les céramiques façonnées à la main par des artistes indépendants.|اكتشف مطبوعات أصلية وخزفيات يصنعها فنانون مستقلون يدوياً.
Our selection|Notre sélection|مختاراتنا
Choose a size|Choisir une taille|اختر المقاس
Size|Taille|المقاس
Related pieces|Dans le même esprit|قطع مشابهة
Details|Détails|التفاصيل
View|Vue|عرض

Main|Navigation principale|القائمة الرئيسية
Pagination|Pagination|الصفحات
Management|Gestion|الإدارة
Orders by status|Commandes par statut|الطلبات حسب الحالة
Products by category|Produits par catégorie|المنتجات حسب الفئة
Order volume over time|Volume des commandes|حجم الطلبات عبر الزمن
Current catalog. The period does not apply.|Catalogue actuel, sans filtre de période.|المتجر الحالي، دون تصفية الفترة.
Search|Recherche|بحث
Rows per page|Lignes par page|صفوف لكل صفحة
Export CSV|Exporter en CSV|تصدير CSV
Previous|Précédent|السابق
Next|Suivant|التالي
Actions|Actions|إجراءات
Usage|Utilisation|الاستخدام
In use|Utilisé|مستخدم
Unused|Inutilisé|غير مستخدم
Availability|Disponibilité|التوفر
In stock|En stock|متوفر
Order|Commande|الطلب
Date|Date|التاريخ
Total|Total|المجموع
Role|Rôle|الدور
Registered|Inscrit|مسجل
Price|Prix|السعر
Units|Unités|الوحدات
Period|Période|الفترة
All time|Depuis le début|كل الوقت
Last 7 days|7 derniers jours|آخر 7 أيام
Last 30 days|30 derniers jours|آخر 30 يوما
Last 90 days|90 derniers jours|آخر 90 يوما
Revenue|Chiffre d’affaires|الإيرادات
Revenue over time|Évolution des ventes|الإيرادات عبر الزمن
Units sold by product|Unités vendues par produit|الوحدات المباعة حسب المنتج
Revenue by category|Ventes par catégorie|الإيرادات حسب الفئة
Top clients|Meilleurs clients|أفضل الزبائن
Price and units sold|Prix et unités vendues|السعر والوحدات المباعة
No sales in this period.|Aucune vente sur cette période.|لا مبيعات في هذه الفترة.
Home|Accueil|الرئيسية
Catalog|Catalogue|المتجر
Cart|Panier|السلة
Orders|Commandes|الطلبات
My studio|Mon atelier|مشغلي
Dashboard|Tableau de bord|لوحة التحكم
Products|Produits|المنتجات
Categories|Catégories|الفئات
Creators|Créateurs|المبدعون
Users|Utilisateurs|المستخدمون
Log in|Connexion|تسجيل الدخول
Log out|Déconnexion|تسجيل الخروج
Sign up|Inscription|إنشاء حساب
Menu|Menu|القائمة
My profile|Mon profil|ملفي الشخصي
Language|Langue|اللغة
Dark mode|Mode sombre|الوضع الداكن
Skip to content|Aller au contenu|انتقل إلى المحتوى
Switch to buying|Passer en mode achat|التبديل إلى الشراء
Switch to selling|Passer en mode vente|التبديل إلى البيع
You are offline. Saved pages still work.|Vous êtes hors ligne. Les pages enregistrées fonctionnent.|أنت غير متصل. الصفحات المحفوظة تعمل.
A student demo marketplace. Products, creators and checkout are fictional.|Une place de marché étudiante de démonstration. Produits, créateurs et paiement sont fictifs.|متجر تجريبي لطلاب. المنتجات والمبدعون والدفع خياليون.
Independent studios, small runs|Ateliers indépendants, petites séries|ورشات مستقلة وكميات محدودة
Original work, by the people who|Des œuvres originales, par ceux qui|أعمال أصلية من صنع
make it.|les créent.|مبدعيها.
Prints and handmade objects you won’t find on a supermarket shelf.|Des affiches et objets faits main introuvables en supermarché.|مطبوعات وقطع يدوية لن تجدها في المتاجر الكبرى.
Shop the collection|Voir la collection|تسوق المجموعة
Featured this week|À la une cette semaine|مختارات الأسبوع
Meet the makers|Rencontrez les créateurs|تعرف على المبدعين
Loading...|Chargement...|جار التحميل...
Products could not be loaded. Please reload the page.|Impossible de charger les produits. Rechargez la page.|تعذر تحميل المنتجات. أعد تحميل الصفحة.
Search (press /)|Recherche (touche /)|بحث (اضغط /)
Category|Catégorie|الفئة
All|Tout|الكل
Sort|Trier|ترتيب
Default|Par défaut|افتراضي
Price: low to high|Prix croissant|السعر: من الأقل
Price: high to low|Prix décroissant|السعر: من الأعلى
Name|Nom|الاسم
In stock only|En stock uniquement|المتوفر فقط
Clear filters|Effacer les filtres|مسح المرشحات
No results. Try another search or category.|Aucun résultat. Essayez autre chose.|لا توجد نتائج. جرب بحثا آخر.
Prints|Affiches|مطبوعات
Objects|Objets|قطع
Add to cart|Ajouter au panier|أضف إلى السلة
Sold out|Épuisé|نفد
All stock in cart|Tout le stock est au panier|كل المخزون في السلة
Save to wishlist|Ajouter aux favoris|أضف إلى المفضلة
Remove from wishlist|Retirer des favoris|إزالة من المفضلة
♡ Save|♡ Enregistrer|♡ حفظ
♥ Saved|♥ Enregistré|♥ محفوظ
Saved to wishlist|Ajouté aux favoris|أضيف إلى المفضلة
Removed from wishlist|Retiré des favoris|أزيل من المفضلة
Your browser blocked saving.|Votre navigateur a bloqué l’enregistrement.|منع المتصفح الحفظ.
Back to catalog|Retour au catalogue|العودة إلى المتجر
By|Par|من
Product not found|Produit introuvable|المنتج غير موجود
Go to the catalog to choose a product.|Choisissez un produit dans le catalogue.|اختر منتجا من المتجر.
Creator not found|Créateur introuvable|المبدع غير موجود
Choose a creator from the homepage.|Choisissez un créateur sur l’accueil.|اختر مبدعا من الرئيسية.
Your cart is empty.|Votre panier est vide.|سلتك فارغة.
Browse the catalog|Parcourir le catalogue|تصفح المتجر
Go to checkout|Passer la commande|إتمام الطلب
Remove|Retirer|إزالة
Checkout|Paiement|الدفع
Simulation:|Simulation :|محاكاة:
no payment is taken and nothing is sent.|aucun paiement ni envoi.|لا دفع ولا إرسال.
Email|E-mail|البريد الإلكتروني
Place simulated order|Valider la commande simulée|تأكيد الطلب التجريبي
The order could not be saved.|La commande n’a pas pu être enregistrée.|تعذر حفظ الطلب.
Your orders|Vos commandes|طلباتك
No orders yet.|Aucune commande.|لا توجد طلبات.
Removed product|Produit supprimé|منتج محذوف
My cart|Mon panier|سلتي
Wishlist|Favoris|المفضلة
My wishlist|Mes favoris|مفضلتي
My orders|Mes commandes|طلباتي
See my order history|Voir l’historique|عرض سجل الطلبات
Nothing saved yet.|Rien d’enregistré.|لا يوجد شيء محفوظ.
Edit cart|Modifier le panier|تعديل السلة
Account|Compte|الحساب
Creator|Créateur|مبدع
Client|Client|زبون
Creator log in|Connexion créateur|دخول المبدعين
Client log in|Connexion client|دخول الزبائن
For makers who sell on MADE.|Pour les créateurs qui vendent sur MADE.|للمبدعين الذين يبيعون على MADE.
Here to buy?|Vous venez acheter ?|جئت للشراء؟
New here?|Nouveau ?|جديد هنا؟
Create an account|Créer un compte|أنشئ حسابا
Do you sell on MADE?|Vous vendez sur MADE ?|هل تبيع على MADE؟
Create your account|Créez votre compte|أنشئ حسابك
Already have an account?|Déjà un compte ?|لديك حساب؟
Password|Mot de passe|كلمة المرور
Password (8 characters or more)|Mot de passe (8 caractères minimum)|كلمة المرور (8 أحرف على الأقل)
Confirm password|Confirmez le mot de passe|تأكيد كلمة المرور
Enter your name.|Saisissez votre nom.|أدخل اسمك.
Enter a valid email, like name@example.com.|E-mail valide requis, ex. name@example.com.|أدخل بريدا صحيحا مثل name@example.com.
Enter your password.|Saisissez votre mot de passe.|أدخل كلمة المرور.
Use at least 8 characters.|Au moins 8 caractères.|استخدم 8 أحرف على الأقل.
The passwords do not match.|Les mots de passe diffèrent.|كلمتا المرور غير متطابقتين.
Wrong email or password.|E-mail ou mot de passe incorrect.|البريد أو كلمة المرور خطأ.
An account with this email already exists. Log in instead.|Ce compte existe déjà. Connectez-vous.|هذا الحساب موجود. سجل الدخول.
This is a client account. Use the client log in.|Compte client : utilisez la connexion client.|هذا حساب زبون. استخدم دخول الزبائن.
This is a creator account. Use the creator log in.|Compte créateur : utilisez la connexion créateur.|هذا حساب مبدع. استخدم دخول المبدعين.
Add a product|Ajouter un produit|إضافة منتج
Description|Description|الوصف
Price in euros|Prix en euros|السعر باليورو
Stock|Stock|المخزون
Artwork|Illustration|الصورة
Save product|Enregistrer le produit|حفظ المنتج
Cancel|Annuler|إلغاء
Edit|Modifier|تعديل
Delete|Supprimer|حذف
No products yet. Add your first one below.|Aucun produit. Ajoutez le premier.|لا منتجات بعد. أضف أول منتج.
Add|Ajouter|إضافة
Save|Enregistrer|حفظ
Saved|Enregistré|تم الحفظ
Deleted|Supprimé|تم الحذف
Biography|Biographie|نبذة
Product|Produit|المنتج
Quantity|Quantité|الكمية
Status|Statut|الحالة
Pending|En attente|قيد الانتظار
Shipped|Expédiée|تم الشحن
Cancelled|Annulée|ملغاة
Guest|Invité|ضيف
Demo account|Compte de démonstration|حساب تجريبي
Nothing here yet.|Rien pour le moment.|لا يوجد شيء بعد.
Delete this item? This cannot be undone.|Supprimer cet élément ? Action irréversible.|حذف هذا العنصر؟ لا يمكن التراجع.
It is still used by a product.|Encore utilisé par un produit.|ما زال مستخدما في منتج.
Please check this field.|Vérifiez ce champ.|تحقق من هذا الحقل.`;

const PATTERNS = [
  [/^Page (\d+) of (\d+)$/, "Page $1 sur $2", "صفحة $1 من $2"],
  [/^(\d+) results$/, "$1 résultats", "النتائج: $1"],
  [/^Cart \((\d+)\)$/, "Panier ($1)", "السلة ($1)"],
  [/^(\d+) shown$/, "$1 affichés", "المعروض: $1"],
  [/^(.*?)(\d+) in stock$/, "$1$2 en stock", "$1$2 في المخزون"],
  [/^Total: (.+)$/, "Total : $1", "المجموع: $1"],
  [/^(.+) added to cart$/, "$1 ajouté au panier", "أضيف $1 إلى السلة"],
  [/^(.+) saved$/, "$1 enregistré", "تم حفظ $1"],
  [/^(.+) deleted$/, "$1 supprimé", "تم حذف $1"],
  [/^Delete (.+)\? This cannot be undone\.$/, "Supprimer $1 ? Action irréversible.", "حذف $1؟ لا يمكن التراجع."],
  [/^Edit (.+)$/, "Modifier : $1", "تعديل: $1"],
  [/^Quantity \(max (\d+)\)$/, "Quantité (max $1)", "الكمية (الأقصى $1)"],
  [/^Increase quantity of (.+)$/, "Augmenter la quantité : $1", "زيادة كمية $1"],
  [/^Decrease quantity of (.+)$/, "Réduire la quantité : $1", "إنقاص كمية $1"],
  [/^(\d+) item\(s\), total (.+)$/, "$1 article(s), total $2", "عدد القطع $1، المجموع $2"],
  [/^Simulated order (.+) confirmed\.$/, "Commande simulée $1 confirmée.", "تم تأكيد الطلب التجريبي $1."],
  [/^(\d+ × .+) each$/, "$1 l’unité", "$1 للقطعة"],
  [/^Artwork: (.+)$/, "Illustration : $1", "صورة: $1"],
  [/^Artwork (\d+)$/, "Illustration $1", "صورة $1"],
];

export const lang = document.documentElement.lang;
const column = { fr: 1, ar: 2 }[lang];
const dictionary = new Map(WORDS.trim().split("\n").map((line) => {
  const parts = line.split("|");
  return [parts[0], parts[column]];
}));

export function t(text) {
  const key = text.trim();
  if (!column || !key) return text;
  let result = dictionary.get(key);
  if (!result) {
    const match = PATTERNS.find(([pattern]) => pattern.test(key));
    if (match) result = key.replace(match[0], match[column]);
  }
  return result ? text.replace(key, () => result) : text;
}

function translate(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const next = t(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  } else if (node.nodeType === Node.ELEMENT_NODE && !node.matches("script, textarea, [data-no-translate]")) {
    for (const name of ["alt", "aria-label", "placeholder", "title"]) {
      const value = node.getAttribute(name);
      if (value && t(value) !== value) node.setAttribute(name, t(value));
    }
    node.childNodes.forEach(translate);
  }
}

document.title = document.title === "MADE" ? site.brand : t(document.title.split(" | ")[0]) + " | " + site.brand;
if (column) {
  translate(document.body);
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "characterData") translate(change.target);
      else change.addedNodes.forEach(translate);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  // The browser's own form messages follow the chosen language too.
  document.addEventListener("invalid", (e) => e.target.setCustomValidity(t("Please check this field.")), true);
  document.addEventListener("input", (e) => e.target.setCustomValidity?.(""), true);
}
