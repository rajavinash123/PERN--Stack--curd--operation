import arcjet ,{ tokenBucket ,shield,detectBot} from "@arcjet/node";
import "dotenv/config";

//initialize Arcjet

export const aj=arcjet.init({
    ket:process.env.ARCJET_KEY,
    characteristics:["ip.src"],
    rules:[
        //shield protection your app from common attack eg SQL injection ,XSS ,CSRF attack
        shield({mode:"LIVE"}),
        detectBot({
            mode:"LIVE",
            //block all bots except from search enginers
            allow:"CATEGORY_SEARCH_ENGINE"
            //see  the full list at https://arcjet.com/bot-list/
        }),
        //rate limiting 
        tokenBucket({
            mode:"LIVE",
            refillRate:5,
            interval:10,
            capacity:10,
        }),
    ],
});