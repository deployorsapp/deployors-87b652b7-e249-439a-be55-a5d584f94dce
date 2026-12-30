
window.STORE = window.STORE || {};
STORE.currency = "ر.س";
STORE.favs = new Set();
STORE.cart = [];
STORE.state = {category:"all", search:"", sort:"featured", detailId:null, detailQty:1};
STORE.categories = ["عطور","عناية","إكسسوارات","أزياء"];
STORE.products = [
  {id:1,name:"عطر نسمة الصباح",category:"عطور",desc:"عطر منعش بنفحات الحمضيات والياسمين يناسب يومك واجتماعاتك.",price:349,tag:"جديد",photo:"perfume-gold",opts:[{label:"الحجم",values:["50 مل","100 مل"]}]},
  {id:2,name:"عطر العود الملكي",category:"عطور",desc:"مزيج فاخر من العود والعنبر لحضور استثنائي.",price:469,tag:"الأكثر طلبًا",photo:"perfume-oud",opts:[{label:"الحجم",values:["50 مل","100 مل"]}]},
  {id:3,name:"طقم العناية المتكاملة",category:"عناية",desc:"مجموعة عناية يومية للبشرة تشمل الأساسيات.",price:239,tag:"",photo:"skincare-set",opts:[{label:"النوع",values:["عادي","حساس"]}]},
  {id:4,name:"سيروم الترطيب العميق",category:"عناية",desc:"تركيبة مرطبة غنية لبشرة نضرة ومشرقة.",price:159,tag:"",photo:"skincare-serum",opts:[{label:"التركيز",values:["خفيف","قوي"]}]},
  {id:5,name:"ساعة هارموني كلاسيك",category:"إكسسوارات",desc:"تصميم كلاسيكي بحزام جلدي يناسب كل إطلالة.",price:749,tag:"جديد",photo:"watch-luxury",opts:[{label:"اللون",values:["بني","أسود"]}]},
  {id:6,name:"سوار لمسة الذهبي",category:"إكسسوارات",desc:"سوار معدني بلمسة ذهبية ناعمة.",price:289,tag:"",photo:"jewelry-gold",opts:[{label:"اللون",values:["ذهبي","فضي"]}]},
  {id:7,name:"حقيبة جلدية فاخرة",category:"إكسسوارات",desc:"حقيبة أنيقة بتصميم عملي تتسع ليومك كاملًا.",price:549,tag:"",photo:"handbag",opts:[{label:"اللون",values:["بني","أسود","عاجي"]}]},
  {id:8,name:"عباية مزخرفة",category:"أزياء",desc:"عباية بقصّة عصرية وتفاصيل مميزة.",price:379,tag:"",photo:"abaya-colored",opts:[{label:"المقاس",values:["S","M","L"]}]}
];
STORE.featuredId = STORE.products[0].id;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function getProduct(id){return STORE.products.find(p=>p.id==id);}
function formatPrice(n){return n.toLocaleString("ar-EG",{maximumFractionDigits:0})+" "+STORE.currency;}
STORE.cartTotal = function(){return STORE.cart.reduce((sum,l)=>sum+(l.price*l.qty),0);};

async function loadCatalog(){
  try{
    const items = await Deployors.feed("catalog_products");
    if(items && items.length){
      const real = items.map((item,index)=>{
        const data = item.data || {};
        if(data.name && data.price && data.price > 0){
          return {
            id: index + 1000,
            name: data.name,
            category: data.category || "منتجات",
            desc: data.description || "منتج من متجر لمسة",
            price: typeof data.price === "number" ? data.price : parseFloat(data.price) || 0,
            tag: "",
            photo: "gift-boxes",
            opts: [{label:"الخيار",values:["أساسي"]}]
          };
        }
        return null;
      }).filter(Boolean);
      if(real.length){
        STORE.products = real;
        STORE.categories = [...new Set(real.map(p=>p.category))];
      }
    }
  }catch(e){}
  if(STORE.renderGrid) STORE.renderGrid();
  if(STORE.renderFilters) STORE.renderFilters();
  if(STORE.renderMarquee) STORE.renderMarquee();
}
STORE.loadCatalog = loadCatalog;
loadCatalog();
