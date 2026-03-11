export function passwordValidator(password){
    const regex = /^\S{8,}$/;
    return regex.test(password);

}