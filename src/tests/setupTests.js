// Polyfill TextEncoder and TextDecoder for react-router-dom in Jest
const { TextEncoder, TextDecoder } = require("util");
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
