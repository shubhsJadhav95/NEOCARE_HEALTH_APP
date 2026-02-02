import {myaxios} from "./constants.js";

export const signUp=(user)=>{
    return myaxios.post('//api/auth/register',user).then((response) => response.json())
}