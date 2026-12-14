---
title: 'JavaScript isNaN() vs Number.isNaN(): Coercion Explained'
description: See why JavaScript isNaN() converts strings before checking them, while Number.isNaN() detects only the numeric NaN value.
author: Truong Phan
type: article
status: published
image: /media/isnan-number_isnan/banner.jpg
imageAlt: JavaScript comparison of isNaN and Number.isNaN
date: 2021-05-19
updated: '2026-11-29'
tags:
  - javascript
  - fundamentals
---
JavaScript’s global `isNaN()` coerces its argument to a number before checking it. `Number.isNaN()` returns `true` only for the numeric value `NaN`.

```javascript
isNaN("abc");          // true: Number("abc") is NaN
Number.isNaN("abc");   // false: the argument is a string
```

```javascript
isNaN("");                  // false: Number("") is 0
Number.isNaN(Number(""));   // false: the converted value is 0
```

Use `Number.isNaN(value)` to check a calculation’s result. For a form input, reject empty strings separately and use `Number.isFinite(Number(value))` if the input must be a finite number.

## What is `NaN`?

`NaN` is shorthand for *Not A Number*, specified in The IEEE Standard for Floating-Point Arithmetic (IEEE 754-2008) for floating-point arithmetic established in 1985. In Javascript context, it is a "*property of the global object. In other words, it is a variable in global scope.*". It has below characteristics:

* It is considered a `Number` type
* Equalivent to `Number.NaN`
* `NaN` is the only value in JavaScript which is not equal to itself.
* It's falsy

```javascript

console.log(NaN === NaN) // false
console.log(NaN == NaN) // false

console.log(NaN !== NaN) // true
console.log(NaN != NaN) // true
console.log(typeof(NaN)) // number
a = NaN;
a ? true : false //false
```

## `isNaN()`

As you can see `NaN` even can not be compared to itself, so how we can detect if a variable is a `NaN`, before ES6 we can use the function `isNaN()`, yet considered the following examples.

```javascript

isNaN(NaN); // true
isNaN('NaN');   // true
isNaN(undefined); // true
isNaN({}); // true
isNaN('Truongphan.com'); // true
isNaN(''); // false
isNaN('12abcd') // true
```

To understand this behavior, we need to understand how it works properly.
According to [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/isNaN): "*When the argument to the isNaN function is not of type Number, the value is first **coerced to a `Number`**. The resulting value is then tested to determine whether it is `NaN`*"

Then, many people argue that its behavior for non-numeric arguments has been confusing and may cause unexpected results. As the result, the new function was introduced in ECMAScript 2015 (ES6) to solve this problem.

## `Number.isNaN()`

It is a static function from the primitive wrapper object - Number. The most important feature of the function is that it **doesn't force converting the argument to a number**. Because `NaN` is the only value in JavaScript that is not equal to itself, Number.isNaN() has been claimed it is necessary.

```javascript

Number.isNaN(NaN);        // true
Number.isNaN(Number.NaN); // true
Number.isNaN(0 / 0);      // true

// e.g. these would have been true with global isNaN()
Number.isNaN('NaN');      // false
Number.isNaN(undefined);  // false
Number.isNaN({});         // false
Number.isNaN('Truongphan.com');   // false
Number.isNaN(''); // false
Number.isNaN('12abcd') // false

```

## Conclusion

From my personal point of view, `isNaN()` may not be a bug as many people thought but it could be considered when you want to focus on the detection of value. The thing is that we need to comprehend its mechanism that it will try to convert arguments to `Number`. For reliability, we should implement `Number.isNaN()` when we want to make sure its argument is `Number` for the comparison.

## P/S

As the article has been [discussed actively on Reddit](https://www.reddit.com/r/javascript/comments/nhgy7g/pair_of_concepts_may_confuse_you_in_javascript/), and there is a discussion about Polyfill, so here is a quick and short Polyfill for `Number.isNaN()` in case you want to support ES5 and previous versions.

```javascript
if (!Number.isNaN) {
  Number.isNaN = function(n) {
    return n !== n;
  };
}
```
