declare const ONLY_SERVER: false | true;
declare const ONLY_BROWSER: false | true;
declare const SERVER: boolean;
declare const BROWSER: boolean;
declare function NOT_ON_SERVER(reason?: string): never;
declare function NOT_ON_BROWSER(reason?: string): never;
