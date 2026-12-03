import bcrypt from "bcrypt"
const password="hello123@"
async function passwordDemo()
{
    const hashpassword=await bcrypt.hash(password,10)
    console.log("ORIGINAL PASSWORD : ",password)
    console.log("HASHED PASSWORD : ",hashpassword)

    const isMatch=await bcrypt.compare(
        password,hashpassword  
    )

    console.log("MATCHED PASSWORD : ",isMatch)

    const isWrongMatch=await bcrypt.compare(
        "abcgdkjdj",hashpassword
    )
    console.log("ISWRONGMATCH PASSWORD : ",isWrongMatch)

}