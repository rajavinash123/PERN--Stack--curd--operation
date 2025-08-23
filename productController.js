
import {sql} from "../config/db.js"


//CURD OPERATIONs

export const getProducts=async (req,res)=>{

   try{

     const products=await sql`
    SELECT * FROM products
    ORDER BY created_at DESC

    `;
    console.log("featch products",products)
    res.status(200).json({sucess:true,data:products})
   }catch(err){
    console.log("Error in getProducts function",err);
    res.status(500).json({sucess:false,message:"internal server Error"})
   }
   
};
export const createProduct=async(req,res)=>{
    const {name,image,price}=req.body
    if(!name || !image || !price){
        return res.status(400).json({sucess:false,message :"ALl fields are required"})
    }
    try{
       const newProduct= await sql`
        INSERT INTO products(name,image,price)
        VALUES(${name},${image},${price})
        RETURNING * `;
        //free to used postman
        res.status(201).json({sucess:true,data:newProduct[0]});
    }catch(err){
        console.log("Error createProduct function",err);
        res.status(500).json({sucess:false,message:"server error"});
    }
   
};
export const getProduct=async(req,res)=>{

  const{id}= req.params 
  try{
  const product=await sql`
  SELECT * FROM products
  WHERE id=${id};
  `;
  res.status(200).json({sucess:true,data:product[0]});
  }catch(err){
    console.log("Error in getProduct function",err);
    res.status(500).json({sucess:false,message:"server error"});
 
  }
};

export const updateProduct=async(req,res)=>{
    const {id}=req.params
    const{name,image,price}=req.body
    try{
     const updateProduct=await sql`
     UPDATE products
     SET name=${name},image=${image},price=${price}
     WHERE id=${id}
     RETURNING *`;

     if(updateProduct.length===0){
        return res.status(404).json({
            sucess:false,
            message:"product not found"
        });
     }
     res.status(200).json({sucess:true,data:updateProduct[0]});
    }catch(err){
        console.log("Error in updateProduct function",err);
        res.status(500).json({sucess:false,message:"server error"});
    }
};

export const deleteProduct=async(req,res)=>{
    const {id}=req.params
    try{
        const deleteProduct=await sql`
        DELETE FROM products
        WHERE id=${id}
        RETURNING *`;
        if(deleteProduct.length===0){
            return res.status(404).json({
                sucess:false,
                message:"product not found"
            });
        }
    }catch(err){
        console.log("Error in deleteProduct function",err);
        res.status(500).json({sucess:false,message:"server error"});
    }

};