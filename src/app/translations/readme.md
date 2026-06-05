### File structure

src/app/i18n.js: configuration of i18next instance

src/app/translations/\*.js: locations of translation, js file is used currently, in which comment can be added

### i18n key naming conversion

Every i18n key should be in this fashion of composition: `{file path}.{type}.{identifier}`

file path: relative path starting from src/app and should be separated by dot sign

(if the key is used in folder /A/B/index.js, the key can be simplifed to `A.B` instead of `A.B.index`)

type: describes the functionality of the copy write, .i.e button, text, header, placeholder

types used: [button, label, text, error, placeholder, header, option]

identifier: description of the key
(If the purpose that copy write serves is unique inside the component, identifer could be omitted from the i18n key. For example, it is not mandatory to put identifer for the only title of a component.)

If a key is used in multiple files, it can be named as `common.{type}.{identifier}`
