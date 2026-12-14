---
title: 'Object.hasOwn() vs hasOwnProperty() vs in Explained'
description: Compare JavaScript property checks with an interactive example. Try inherited keys, objects without prototypes and a shadowed hasOwnProperty method.
author: Truong Phan
type: article
status: published
image: /media/object-hasown-vs-hasownproperty-vs-in/property-check-showdown-cover.png
date: '2026-08-31'
updated: '2026-12-14'
tags:
  - javascript
  - fundamentals
imageAlt: >-
  JavaScript property check comparison showing Object.hasOwn, hasOwnProperty,
  and in operator
---
Use `Object.hasOwn(obj, key)` to check whether a JavaScript object defines a property itself. Use `key in obj` when inherited properties should count. For example, `"toString" in {}` is `true` because the method is inherited, while `Object.hasOwn({}, "toString")` is `false`.

Both `Object.hasOwn()` and `hasOwnProperty()` check ownership. The difference is where the function lives. An object can shadow or lack `hasOwnProperty()`. Calling the static method on `Object` avoids that dependency.

<fieldset name="property-check"></fieldset>

## When to Use Which

| Scenario | Recommended |
|---|---|
| Modern code (ES2022+), own-property check | `Object.hasOwn(obj, key)` |
| Legacy ES5 support needed | `Object.prototype.hasOwnProperty.call(obj, key)` |
| Need prototype chain included | `"key" in obj` |
| Dictionary objects (`Object.create(null)`) | `Object.hasOwn(obj, key)` |
| Security-sensitive / untrusted objects | `Object.hasOwn(obj, key)` |

## The Three Contenders

```javascript
const user = { name: "Alice", age: 30 };

// 1. Object.hasOwn() — ES2022, static method on Object
Object.hasOwn(user, "name");        // true
Object.hasOwn(user, "toString");    // false (ignores prototype)

// 2. hasOwnProperty() — instance method, ES5
user.hasOwnProperty("name");        // true
user.hasOwnProperty("toString");    // false (ignores prototype)

// 3. in operator — checks prototype chain too
"name" in user;                     // true
"toString" in user;                 // true (checks prototype!)
```

At first glance, #1 and #2 look identical. #3 is the odd one out — it walks the prototype chain. But the devil is in the edge cases.

## Edge Case: Objects Without a Prototype

This is where `hasOwnProperty()` bites you:

```javascript
const dict = Object.create(null);  // no prototype!
dict.key = "value";

dict.hasOwnProperty("key");
// TypeError: dict.hasOwnProperty is not a function

Object.hasOwn(dict, "key");        // true — works fine
"key" in dict;                     // true — works fine
```

`Object.create(null)` creates an object with `null` as its prototype. No `Object.prototype` means no `hasOwnProperty` method. This pattern is common for dictionaries/maps where you don't want prototype pollution.

**Bottom line:** If you use `hasOwnProperty()`, you must guard it:

```javascript
// The safe but verbose way
Object.prototype.hasOwnProperty.call(dict, "key");  // true

// Or just use Object.hasOwn()
Object.hasOwn(dict, "key");  // true, clean, no guard needed
```

## Edge Case: Shadowed `hasOwnProperty`

Someone (or a library) can shadow the method:

```javascript
const obj = {
  hasOwnProperty: () => false,  // malicious or accidental
  realProp: "value"
};

obj.hasOwnProperty("realProp");   // false — LIES!
Object.hasOwn(obj, "realProp");   // true — correct
"realProp" in obj;                // true — correct
```

This is rare in application code but common in CTF challenges and security-sensitive contexts. `Object.hasOwn()` bypasses the instance entirely.

## The `in` Operator: When You *Want* Prototype Checks

Sometimes you *do* want to check the prototype chain:

```javascript
class Animal {
  constructor(name) { this.name = name; }
  speak() { return "..."; }
}

class Dog extends Animal {
  speak() { return "Woof"; }
}

const dog = new Dog("Rex");

Object.hasOwn(dog, "speak");     // false — it's on the prototype
dog.hasOwnProperty("speak");     // false
"speak" in dog;                  // true — finds it on Dog.prototype

// Practical use: checking if a method exists anywhere in the chain
if (typeof dog.speak === "function") {
  dog.speak();  // safe to call
}
```

## What happens with null or undefined?

All three checks throw a `TypeError` for `null` and `undefined`. Guard the input if a missing record is normal. A missing key and a key whose value is `undefined` are different cases.

```javascript
function hasProp(obj, key) {
  return obj != null && Object.hasOwn(obj, key);
}

hasProp(null, "price");                 // false
hasProp({}, "price");                   // false
hasProp({ price: undefined }, "price"); // true
```

For a PATCH request, that distinction can decide whether to leave a field untouched or clear it. Validate the value separately before applying the update.

## Browser support and older runtimes

[MDN lists Object.hasOwn as widely available since March 2022](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn#browser_compatibility). For a library that also runs on older engines, use a local fallback.

```javascript
const owns = Object.hasOwn || ((obj, key) =>
  Object.prototype.hasOwnProperty.call(obj, key)
);
```

## When to use Reflect.has()

Like `in`, [Reflect.has](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/has) includes inherited keys and requires an object as the target. It is useful when you need a function, for example as the default implementation of a proxy’s `has` trap.

```javascript
Reflect.has({}, "toString"); // true
Reflect.has("abc", "length"); // TypeError
Object.hasOwn("abc", "length"); // true, the string is boxed
```

## Real-World Anti-Patterns

### 1. The `hasOwnProperty` Guard That Isn't

```javascript
// Common but wrong — still breaks on Object.create(null)
function hasProp(obj, key) {
  return obj && obj.hasOwnProperty(key);
}

// Correct
function hasProp(obj, key) {
  return obj != null && Object.prototype.hasOwnProperty.call(obj, key);
}

// Modern
function hasProp(obj, key) {
  return obj != null && Object.hasOwn(obj, key);
}
```

### 2. Checking Array Indices with `in`

```javascript
const arr = ["a", "b", "c"];
arr[5] = "f";  // sparse array

"5" in arr;           // true
Object.hasOwn(arr, "5");  // true
"3" in arr;           // false — hole
Object.hasOwn(arr, "3");  // false — hole

// But:
arr.hasOwnProperty("3");  // false — hole
```

Sparse arrays have "holes" — indices that were never set. All three correctly report `false` for holes.

### 3. The `for...in` Trap

```javascript
const obj = Object.create({ inherited: true });
obj.own = true;

for (const key in obj) {
  console.log(key);  // "own", "inherited"
}

// Filter with hasOwn:
for (const key in obj) {
  if (Object.hasOwn(obj, key)) {
    console.log(key);  // "own" only
  }
}
```

`for...in` iterates enumerable properties including inherited ones. `Object.hasOwn()` filters to own properties only.

## Summary

When you need to check a property’s value after confirming it exists, see [how JavaScript’s isNaN() and Number.isNaN() handle coercion](/2021/05/19/isNaN-vs-Number_isNaN/).

- **`Object.hasOwn(obj, key)`** — modern default. Safe, explicit, unshadowable.
- **`obj.hasOwnProperty(key)`** — legacy. Breaks on `Object.create(null)` and shadowed methods. Avoid in new code.
- **`"key" in obj`** — prototype-inclusive. Use when you *want* inherited properties.
