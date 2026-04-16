const natural = require("natural");

const tokenizer = new natural.WordTokenizer();

const skillsList = [
"javascript","html","css","react","node","nodejs","express",
"mongodb","mysql","python","java","c","c++","typescript",
"angular","vue","bootstrap","tailwind","git","github",
"docker","kubernetes","aws","sql","nosql","rest","api"
];

function extractSkills(text){

const tokens = tokenizer.tokenize(text.toLowerCase());

let foundSkills = [];

tokens.forEach(word => {

if(skillsList.includes(word)){
foundSkills.push(word);
}

});

return [...new Set(foundSkills)];

}

module.exports = extractSkills;