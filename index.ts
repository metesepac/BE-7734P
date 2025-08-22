import express, {Express} from 'express';
import knex from 'knex';
import bodyParser from "body-parser";


const db = knex({
    client: 'postgresql',
    connection: {
      database: 'BE7734P',
      user:     'postgres',
      password: '<<<<'
    }
  })

const app: Express = express()
app.use(bodyParser.json({limit: "100mb"}))
app.use(bodyParser.urlencoded({limit:"50mb", extended: true}))
const port=4000;

/* ------------------------------------------------------- */
interface Category  {
  categoryid: number;
  name: string;
  created_at:Date;
  deleted_at:Date;
};

interface Comment{
  commentid:number;
  postid:number;
  content:string;
  commenter_name:string;
  created_at:Date;
}
interface Post{
  postid:number;
  categoryid:number;
  title:string;
  content:string;
  created_at:Date;
  published_at:Date;
  deleted_at:Date;
}



/* ------------------------------------------------------- */
app.post("/categories",async (req,res)=>{
    db.insert({categoryid:req.body.categoryid, name:req.body.name,created_at:req.body.created_at}).from('category').then(
      function(){res.send("Kayıt Eklendi.")}
     ,function(){res.send("Bu ID Kullanılmaktadır.")}
    ) 
});



app.get("/categories",async (req,res)=>{

  switch (req.query.showDeleted) {
    case undefined:
            db.from('category').where({deleted_at:null}).then(data => 
            { if (data[0]!==undefined){
            res.json(data)
            }else {res.send("Kayıt yok.")}
            })
    break;
    case "onlyDeleted":
            db.from('category').whereNotNull("deleted_at").then(data => 
            { if (data[0]!==undefined){
            res.json(data)
            }else {res.send("Kayıt yok.")}
            })      
    break;  
    case "true":
            db.from('category').then(data => 
            { if (data[0]!==undefined){
            res.json(data)
            }else {res.send("Kayıt yok.")}
            })           
    break;
    case "false":
            db.from('category').where({deleted_at:null}).then(data => 
            { if (data[0]!==undefined){
            res.json(data)
            }else {res.send("Kayıt yok.")}
            })      
    break;
    default:
    break;
  }


 
});  

app.get("/categories/:id",async (req,res)=>{
  db.from("category").where({deleted_at:null,categoryid:req.params.id.toString()})
  .then(
    data=>
     { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Böyle bir id  yok.")}
   }
  )
});

app.patch("/categories/:id",async (req,res)=>{
  const a  = await db.from("category").select("categoryid").where({deleted_at:null,categoryid:req.params.id.toString()}); 
  const b  = await db.from("category").select("categoryid").where({categoryid:req.body.categoryid}); 
  if (JSON.stringify(a)!=='[]' && JSON.stringify(b)==='[]'){
    db.from("category").where({deleted_at:null,categoryid:req.params.id.toString()}).update({
      categoryid:req.body.categoryid, name:req.body.name,created_at:req.body.created_at
    })
    .then( function () {res.send("Kayıt Güncellendi.")},function () {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.")})
    } else {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.") }
});

app.delete("/categories/:id",async (req,res)=>{
  const a  = await db.from("category").select("categoryid").where({deleted_at:null,categoryid:req.params.id.toString()}); 
  if (JSON.stringify(a)!='[]'){
     const now=new Date();
 db.from("category").where({deleted_at:null,categoryid:req.params.id.toString()}).update({deleted_at:now})
 .then( function () {res.send("Silindi.")}
)
  }else {res.send("ID kayıtlı değil. Hata var. Silinemedi.")}
});

/* ------------------------------------------------------- */

app.post("/posts",async(req,res)=>{
    db.insert({postid:req.body.postid,categoryid:req.body.categoryid, title:req.body.title,
      content:req.body.content, created_at:req.body.created_at,published_at:req.body.published_at}).from('post').then(
      function(){res.send("Kayıt Eklendi.")}
     ,function(){res.send("Bu ID Kullanılmaktadır.")}
    ) 
});



app.get("/posts",async(req,res)=>{
  if (req.query.showDeleted===undefined&&req.query.status===undefined&&req.query.category===undefined){
     db.from('post').where({deleted_at:null}).then(data => 
        { if (data[0]!==undefined){
         res.json(data);
      }else {res.send("Kayıt yok.")}
   })   
  }
 
  if (req.query.category!==undefined){
  if (req.query.showDeleted!==undefined && req.query.status!==undefined){
        if (req.query.showDeleted==="true"&&req.query.status==="published"){
                      db.from('post').where({categoryid:req.query.category}).whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })   
        }
        if (req.query.showDeleted==="true"&&req.query.status==="draft"){
                      db.from('post').where({categoryid:req.query.category,published_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="true"&&req.query.status==="all"){
                      db.from('post').where({categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        /* ------------------------------------- */
        if (req.query.showDeleted==="false"&&req.query.status==="published"){
                      db.from('post').where({deleted_at:null,categoryid:req.query.category}).whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="false"&&req.query.status==="draft"){
                      db.from('post').where({published_at:null,deleted_at:null,categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })           
        }
        if (req.query.showDeleted==="false"&&req.query.status==="all"){
                      db.from('post').where({deleted_at:null,categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })             
        }
        /* --------------------------------------- */
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="published"){
                      db.from('post').where({categoryid:req.query.category}).whereNotNull("deleted_at").whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })              
        }
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="draft"){
                      db.from('post').where({published_at:null,categoryid:req.query.category}).whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })              
        }
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="all"){
                      db.from('post').where({categoryid:req.query.category}).whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
  }
  if (req.query.showDeleted===undefined && req.query.status!==undefined){
        if (req.query.status==="published"){
                      db.from('post').where({categoryid:req.query.category}).whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })               
        }
        if (req.query.status==="draft"){
                      db.from('post').where({published_at:null,categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })              
        }
        if (req.query.status==="all"){
                      db.from('post').where({categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
  }
  if (req.query.showDeleted!==undefined && req.query.status===undefined){
        if (req.query.showDeleted==="true"){
                      db.from('post').where({categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })           
        }
        if (req.query.showDeleted==="false"){
                      db.from('post').where({deleted_at:null,categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="onlyDeleted"){
                      db.from('post').where({categoryid:req.query.category}).whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })              
        }
  }
  if (req.query.showDeleted===undefined && req.query.status===undefined){
                      db.from('post').where({categoryid:req.query.category}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      }) 
  }
/* ==========================CATEGORYID OLMAYANLAR */
 
  } else {
  if (req.query.showDeleted!==undefined && req.query.status!==undefined){
       if (req.query.showDeleted==="true"&&req.query.status==="published"){
                      db.from('post').whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })         
        }
        if (req.query.showDeleted==="true"&&req.query.status==="draft"){
                     db.from('post').where({published_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })           
        }
        if (req.query.showDeleted==="true"&&req.query.status==="all"){
                      db.from('post').then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })               
        }
        /* ------------------------------------- */
        if (req.query.showDeleted==="false"&&req.query.status==="published"){
                      db.from('post').where({deleted_at:null}).whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="false"&&req.query.status==="draft"){
                      db.from('post').where({published_at:null,deleted_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })           
        }
        if (req.query.showDeleted==="false"&&req.query.status==="all"){
                      db.from('post').where({deleted_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })               
        }
        /* --------------------------------------- */
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="published"){
                      db.from('post').whereNotNull("deleted_at").whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })             
        }
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="draft"){
                      db.from('post').where({published_at:null}).whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="onlyDeleted"&&req.query.status==="all"){
                      db.from('post').whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })                
        }
  }
  if (req.query.showDeleted===undefined && req.query.status!==undefined){
        if (req.query.status==="published"){
                      db.from('post').whereNotNull("published_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.status==="draft"){
                      db.from('post').where({published_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.status==="all"){
                      db.from('post').then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })             
        }
  }
  if (req.query.showDeleted!==undefined && req.query.status===undefined){
        if (req.query.showDeleted==="true"){
                      db.from('post').then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })            
        }
        if (req.query.showDeleted==="false"){
                      db.from('post').where({deleted_at:null}).then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })             
        }
        if (req.query.showDeleted==="onlyDeleted"){
                      db.from('post').whereNotNull("deleted_at").then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })           
        }
  }
  if (req.query.showDeleted===undefined && req.query.status===undefined){
                      db.from('post').then(data => 
                      { if (data[0]!==undefined){
                      res.json(data);
                      }else {res.send("Kayıt yok.")}
                      })    
  }
  }


});  

app.get("/posts/:id",async(req,res)=>{
  db.from("post").where({deleted_at:null,categoryid:req.params.id.toString()})
  .then(
    data=>
     { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Böyle bir id  yok.")}
   }
  )
});

app.patch("/posts/:id",async(req,res)=>{
  const a  = await db.from("post").select("postid").where({deleted_at:null,postid:req.params.id.toString()}); 
  const b  = await db.from("post").select("postid").where({postid:req.body.postid}); 
  if (JSON.stringify(a)!=='[]' && JSON.stringify(b)==='[]'){
    db.from("post").where({deleted_at:null,postid:req.params.id.toString()}).update({postid:req.body.postid,categoryid:req.body.categoryid, title:req.body.title,
      content:req.body.content, created_at:req.body.created_at,published_at:req.body.published_at
    })
    .then( function () {res.send("Kayıt Güncellendi.")},function () {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.")})
    } else {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.") }
});

app.delete("/posts/:id",async(req,res)=>{
  
  const a  = await db.from("post").select("postid").where({deleted_at:null,postid:req.params.id.toString()}); 
  if (JSON.stringify(a)!='[]'){
     const now=new Date();
 db.from("post").where({deleted_at:null,postid:req.params.id.toString()}).update({deleted_at:now})
 .then( function () {res.send("Silindi.")}
)
  }else {res.send("ID kayıtlı değil. Hata var. Silinemedi.")}
 
});

/* ------------------------------------------------------- */
app.post("/comments",(req,res)=>{
    db.insert({commentid:req.body.commentid,postid:req.body.postid, content:req.body.content,
      commenter_name:req.body.commenter_name, created_at:req.body.created_at}).from('comment').then(
      function(){res.send("Kayıt Eklendi.")}
     ,function(){res.send("Bu ID Kullanılmaktadır.")}
    ) 
 
});


app.get("/comments",(req,res)=>{

  if (req.query.post!==undefined && req.query.commenter!==undefined){
   db.from('comment').where({postid:req.query.post,commenter_name:req.query.commenter}).then(data => 
        { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Kayıt yok.")}
   })
  }
  if (req.query.post===undefined && req.query.commenter!==undefined){
   db.from('comment').where({commenter_name:req.query.commenter}).then(data => 
        { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Kayıt yok.")}
   })
  }
  if (req.query.post!==undefined && req.query.commenter===undefined){
   db.from('comment').where({postid:req.query.post}).then(data => 
        { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Kayıt yok.")}
   })
  }
  if (req.query.post===undefined && req.query.commenter===undefined){
   db.from('comment').then(data => 
        { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Kayıt yok.")}
   })
  }

 
 
});

app.get("/comments/:id",(req,res)=>{
   db.from("comment").where({commentid:req.params.id.toString()})
  .then(
    data=>
     { if (data[0]!==undefined){
         res.json(data)
      }else {res.send("Böyle bir id  yok.")}
   }
  )
 
});

app.patch("/comments/:id",async(req,res)=>{
  const a  = await db.from("comment").select("commentid").where({commentid:req.params.id.toString()}); 
  const b  = await db.from("comment").select("commentid").where({commentid:req.body.commentid}); 
  if (JSON.stringify(a)!='[]' && JSON.stringify(b)=='[]'){
    db.from("comment").where({commentid:req.params.id.toString()}).update({commentid:req.body.commentid,postid:req.body.postid, content:req.body.content,
      commenter_name:req.body.commenter_name, created_at:req.body.created_at})
    .then( function () {res.send("Kayıt Güncellendi.")},function () {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.")})
    } else {res.send("ID kayıtlı değil. Hata var. Güncellenemedi.") } 
 
});

app.delete("/comments/:id",async(req,res)=>{
   const a  = await db.from("comment").select("commentid").where({commentid:req.params.id.toString()}); 
  if (JSON.stringify(a)!='[]'){
     const now=new Date();
 db.from("comment").where({commentid:req.params.id.toString()}).del()
 .then( function () {res.send("Silindi.")}
)
  }else {res.send("ID kayıtlı değil. Hata var. Silinemedi.")}
});
/* ------------------------------------------------------- */


app.listen(port, ()=>{

    console.log(`Port dinlenmektedir:   http://localhost:${port}/`);
})