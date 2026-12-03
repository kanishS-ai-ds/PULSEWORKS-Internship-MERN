import jwt from "jsonwebtoken";
import { configDotenv } from "dotenv";
configDotenv();
const user={
    id: "123",
    username: "John Doe",
    email: "johndoe@gmail.com"
}


async function demoJWT()
{
    const token=jwt.sign
    (
        {
            id:user.id,
            email:user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn:'1h'
        }   
    )   
    console.log("Generated JWT : ");
    console.log(token)
    const decoded=jwt.verify(token, process.env.JWT_SECRET)
    console.log("VERIFIED TOKEN DATA : ")
    console.log(decoded)

    console.log("USER ID : ",decoded.id);
    console.log("USER EMAIL : ",decoded.email)

    try 
    {
            const invalidtoken="123";
            jwt.verify(
                invalidtoken,process.env.JWT_SECRET
            )
    }
    catch(error){
            console.log("Invalid token..")
    }
}


demoJWT();

