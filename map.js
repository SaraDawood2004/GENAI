const array = [1, 2, 3, 4, 5];

const output = array.map((num) => num * 2);
//map fucntion in js used to transform the array
/// transform means it performs some operation
// it wont modify the original array
console.log(output); // [2, 4, 6, 8, 10]

//for each 
const nums = ["fruits", true, 10]; //diff data types
nums.forEach((item, idx) => console.log(item, idx)); // it will print each item in the array one by one

//objects in javascript
const obj = {
    name: "John",
    age: 30,
    city: "New York",
};
console.log(obj);
//accessing the values of the object    
console.log(obj.name); // John
console.log(obj.age); // 30
console.log(obj.city); // New York