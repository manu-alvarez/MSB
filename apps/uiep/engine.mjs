var bt=Object.defineProperty;var rn=(t,e,n)=>e in t?bt(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var nn=(t,e)=>{for(var n in e)bt(t,n,{get:e[n],enumerable:!0})};var kt=(t,e,n)=>rn(t,typeof e!="symbol"?e+"":e,n);var r={};nn(r,{BRAND:()=>Rn,DIRTY:()=>ne,EMPTY_PATH:()=>cn,INVALID:()=>k,NEVER:()=>fa,OK:()=>O,ParseStatus:()=>C,Schema:()=>_,ZodAny:()=>ee,ZodArray:()=>X,ZodBigInt:()=>se,ZodBoolean:()=>oe,ZodBranded:()=>Me,ZodCatch:()=>ye,ZodDate:()=>ie,ZodDefault:()=>ge,ZodDiscriminatedUnion:()=>Xe,ZodEffects:()=>U,ZodEnum:()=>fe,ZodError:()=>L,ZodFirstPartyTypeKind:()=>w,ZodFunction:()=>Qe,ZodIntersection:()=>ue,ZodIssueCode:()=>u,ZodLazy:()=>pe,ZodLiteral:()=>me,ZodMap:()=>Ee,ZodNaN:()=>Te,ZodNativeEnum:()=>he,ZodNever:()=>Z,ZodNull:()=>le,ZodNullable:()=>W,ZodNumber:()=>ae,ZodObject:()=>z,ZodOptional:()=>q,ZodParsedType:()=>f,ZodPipeline:()=>Ve,ZodPromise:()=>te,ZodReadonly:()=>xe,ZodRecord:()=>Ye,ZodSchema:()=>_,ZodSet:()=>Ae,ZodString:()=>Q,ZodSymbol:()=>je,ZodTransformer:()=>U,ZodTuple:()=>B,ZodType:()=>_,ZodUndefined:()=>ce,ZodUnion:()=>de,ZodUnknown:()=>G,ZodVoid:()=>Ie,addIssueToContext:()=>m,any:()=>qn,array:()=>Dn,bigint:()=>Nn,boolean:()=>Ct,coerce:()=>ma,custom:()=>Tt,date:()=>Mn,datetimeRegex:()=>Et,defaultErrorMap:()=>H,discriminatedUnion:()=>Jn,effect:()=>sa,enum:()=>ra,function:()=>Qn,getErrorMap:()=>we,getParsedType:()=>F,instanceof:()=>Cn,intersection:()=>Hn,isAborted:()=>Ke,isAsync:()=>Se,isDirty:()=>Ge,isValid:()=>Y,late:()=>Pn,lazy:()=>ea,literal:()=>ta,makeIssue:()=>Ne,map:()=>Xn,nan:()=>On,nativeEnum:()=>na,never:()=>Un,null:()=>zn,nullable:()=>ia,number:()=>Pt,object:()=>Fn,objectUtil:()=>ct,oboolean:()=>pa,onumber:()=>ua,optional:()=>oa,ostring:()=>da,pipeline:()=>la,preprocess:()=>ca,promise:()=>aa,quotelessJson:()=>an,record:()=>Gn,set:()=>Yn,setErrorMap:()=>on,strictObject:()=>Bn,string:()=>Rt,symbol:()=>Vn,transformer:()=>sa,tuple:()=>Kn,undefined:()=>Ln,union:()=>Wn,unknown:()=>$n,util:()=>j,void:()=>Zn});var j;(function(t){t.assertEqual=s=>{};function e(s){}t.assertIs=e;function n(s){throw new Error}t.assertNever=n,t.arrayToEnum=s=>{let o={};for(let i of s)o[i]=i;return o},t.getValidEnumValues=s=>{let o=t.objectKeys(s).filter(c=>typeof s[s[c]]!="number"),i={};for(let c of o)i[c]=s[c];return t.objectValues(i)},t.objectValues=s=>t.objectKeys(s).map(function(o){return s[o]}),t.objectKeys=typeof Object.keys=="function"?s=>Object.keys(s):s=>{let o=[];for(let i in s)Object.prototype.hasOwnProperty.call(s,i)&&o.push(i);return o},t.find=(s,o)=>{for(let i of s)if(o(i))return i},t.isInteger=typeof Number.isInteger=="function"?s=>Number.isInteger(s):s=>typeof s=="number"&&Number.isFinite(s)&&Math.floor(s)===s;function a(s,o=" | "){return s.map(i=>typeof i=="string"?`'${i}'`:i).join(o)}t.joinValues=a,t.jsonStringifyReplacer=(s,o)=>typeof o=="bigint"?o.toString():o})(j||(j={}));var ct;(function(t){t.mergeShapes=(e,n)=>({...e,...n})})(ct||(ct={}));var f=j.arrayToEnum(["string","nan","number","integer","float","boolean","date","bigint","symbol","function","undefined","null","array","object","unknown","promise","void","never","map","set"]),F=t=>{switch(typeof t){case"undefined":return f.undefined;case"string":return f.string;case"number":return Number.isNaN(t)?f.nan:f.number;case"boolean":return f.boolean;case"function":return f.function;case"bigint":return f.bigint;case"symbol":return f.symbol;case"object":return Array.isArray(t)?f.array:t===null?f.null:t.then&&typeof t.then=="function"&&t.catch&&typeof t.catch=="function"?f.promise:typeof Map<"u"&&t instanceof Map?f.map:typeof Set<"u"&&t instanceof Set?f.set:typeof Date<"u"&&t instanceof Date?f.date:f.object;default:return f.unknown}};var u=j.arrayToEnum(["invalid_type","invalid_literal","custom","invalid_union","invalid_union_discriminator","invalid_enum_value","unrecognized_keys","invalid_arguments","invalid_return_type","invalid_date","invalid_string","too_small","too_big","invalid_intersection_types","not_multiple_of","not_finite"]),an=t=>JSON.stringify(t,null,2).replace(/"([^"]+)":/g,"$1:"),L=class t extends Error{get errors(){return this.issues}constructor(e){super(),this.issues=[],this.addIssue=a=>{this.issues=[...this.issues,a]},this.addIssues=(a=[])=>{this.issues=[...this.issues,...a]};let n=new.target.prototype;Object.setPrototypeOf?Object.setPrototypeOf(this,n):this.__proto__=n,this.name="ZodError",this.issues=e}format(e){let n=e||function(o){return o.message},a={_errors:[]},s=o=>{for(let i of o.issues)if(i.code==="invalid_union")i.unionErrors.map(s);else if(i.code==="invalid_return_type")s(i.returnTypeError);else if(i.code==="invalid_arguments")s(i.argumentsError);else if(i.path.length===0)a._errors.push(n(i));else{let c=a,l=0;for(;l<i.path.length;){let d=i.path[l];l===i.path.length-1?(c[d]=c[d]||{_errors:[]},c[d]._errors.push(n(i))):c[d]=c[d]||{_errors:[]},c=c[d],l++}}};return s(this),a}static assert(e){if(!(e instanceof t))throw new Error(`Not a ZodError: ${e}`)}toString(){return this.message}get message(){return JSON.stringify(this.issues,j.jsonStringifyReplacer,2)}get isEmpty(){return this.issues.length===0}flatten(e=n=>n.message){let n={},a=[];for(let s of this.issues)if(s.path.length>0){let o=s.path[0];n[o]=n[o]||[],n[o].push(e(s))}else a.push(e(s));return{formErrors:a,fieldErrors:n}}get formErrors(){return this.flatten()}};L.create=t=>new L(t);var sn=(t,e)=>{let n;switch(t.code){case u.invalid_type:t.received===f.undefined?n="Required":n=`Expected ${t.expected}, received ${t.received}`;break;case u.invalid_literal:n=`Invalid literal value, expected ${JSON.stringify(t.expected,j.jsonStringifyReplacer)}`;break;case u.unrecognized_keys:n=`Unrecognized key(s) in object: ${j.joinValues(t.keys,", ")}`;break;case u.invalid_union:n="Invalid input";break;case u.invalid_union_discriminator:n=`Invalid discriminator value. Expected ${j.joinValues(t.options)}`;break;case u.invalid_enum_value:n=`Invalid enum value. Expected ${j.joinValues(t.options)}, received '${t.received}'`;break;case u.invalid_arguments:n="Invalid function arguments";break;case u.invalid_return_type:n="Invalid function return type";break;case u.invalid_date:n="Invalid date";break;case u.invalid_string:typeof t.validation=="object"?"includes"in t.validation?(n=`Invalid input: must include "${t.validation.includes}"`,typeof t.validation.position=="number"&&(n=`${n} at one or more positions greater than or equal to ${t.validation.position}`)):"startsWith"in t.validation?n=`Invalid input: must start with "${t.validation.startsWith}"`:"endsWith"in t.validation?n=`Invalid input: must end with "${t.validation.endsWith}"`:j.assertNever(t.validation):t.validation!=="regex"?n=`Invalid ${t.validation}`:n="Invalid";break;case u.too_small:t.type==="array"?n=`Array must contain ${t.exact?"exactly":t.inclusive?"at least":"more than"} ${t.minimum} element(s)`:t.type==="string"?n=`String must contain ${t.exact?"exactly":t.inclusive?"at least":"over"} ${t.minimum} character(s)`:t.type==="number"?n=`Number must be ${t.exact?"exactly equal to ":t.inclusive?"greater than or equal to ":"greater than "}${t.minimum}`:t.type==="bigint"?n=`Number must be ${t.exact?"exactly equal to ":t.inclusive?"greater than or equal to ":"greater than "}${t.minimum}`:t.type==="date"?n=`Date must be ${t.exact?"exactly equal to ":t.inclusive?"greater than or equal to ":"greater than "}${new Date(Number(t.minimum))}`:n="Invalid input";break;case u.too_big:t.type==="array"?n=`Array must contain ${t.exact?"exactly":t.inclusive?"at most":"less than"} ${t.maximum} element(s)`:t.type==="string"?n=`String must contain ${t.exact?"exactly":t.inclusive?"at most":"under"} ${t.maximum} character(s)`:t.type==="number"?n=`Number must be ${t.exact?"exactly":t.inclusive?"less than or equal to":"less than"} ${t.maximum}`:t.type==="bigint"?n=`BigInt must be ${t.exact?"exactly":t.inclusive?"less than or equal to":"less than"} ${t.maximum}`:t.type==="date"?n=`Date must be ${t.exact?"exactly":t.inclusive?"smaller than or equal to":"smaller than"} ${new Date(Number(t.maximum))}`:n="Invalid input";break;case u.custom:n="Invalid input";break;case u.invalid_intersection_types:n="Intersection results could not be merged";break;case u.not_multiple_of:n=`Number must be a multiple of ${t.multipleOf}`;break;case u.not_finite:n="Number must be finite";break;default:n=e.defaultError,j.assertNever(t)}return{message:n}},H=sn;var wt=H;function on(t){wt=t}function we(){return wt}var Ne=t=>{let{data:e,path:n,errorMaps:a,issueData:s}=t,o=[...n,...s.path||[]],i={...s,path:o};if(s.message!==void 0)return{...s,path:o,message:s.message};let c="",l=a.filter(d=>!!d).slice().reverse();for(let d of l)c=d(i,{data:e,defaultError:c}).message;return{...s,path:o,message:c}},cn=[];function m(t,e){let n=we(),a=Ne({issueData:e,data:t.data,path:t.path,errorMaps:[t.common.contextualErrorMap,t.schemaErrorMap,n,n===H?void 0:H].filter(s=>!!s)});t.common.issues.push(a)}var C=class t{constructor(){this.value="valid"}dirty(){this.value==="valid"&&(this.value="dirty")}abort(){this.value!=="aborted"&&(this.value="aborted")}static mergeArray(e,n){let a=[];for(let s of n){if(s.status==="aborted")return k;s.status==="dirty"&&e.dirty(),a.push(s.value)}return{status:e.value,value:a}}static async mergeObjectAsync(e,n){let a=[];for(let s of n){let o=await s.key,i=await s.value;a.push({key:o,value:i})}return t.mergeObjectSync(e,a)}static mergeObjectSync(e,n){let a={};for(let s of n){let{key:o,value:i}=s;if(o.status==="aborted"||i.status==="aborted")return k;o.status==="dirty"&&e.dirty(),i.status==="dirty"&&e.dirty(),o.value!=="__proto__"&&(typeof i.value<"u"||s.alwaysSet)&&(a[o.value]=i.value)}return{status:e.value,value:a}}},k=Object.freeze({status:"aborted"}),ne=t=>({status:"dirty",value:t}),O=t=>({status:"valid",value:t}),Ke=t=>t.status==="aborted",Ge=t=>t.status==="dirty",Y=t=>t.status==="valid",Se=t=>typeof Promise<"u"&&t instanceof Promise;var g;(function(t){t.errToObj=e=>typeof e=="string"?{message:e}:e||{},t.toString=e=>typeof e=="string"?e:e?.message})(g||(g={}));var $=class{constructor(e,n,a,s){this._cachedPath=[],this.parent=e,this.data=n,this._path=a,this._key=s}get path(){return this._cachedPath.length||(Array.isArray(this._key)?this._cachedPath.push(...this._path,...this._key):this._cachedPath.push(...this._path,this._key)),this._cachedPath}},St=(t,e)=>{if(Y(e))return{success:!0,data:e.value};if(!t.common.issues.length)throw new Error("Validation failed but no issues detected.");return{success:!1,get error(){if(this._error)return this._error;let n=new L(t.common.issues);return this._error=n,this._error}}};function S(t){if(!t)return{};let{errorMap:e,invalid_type_error:n,required_error:a,description:s}=t;if(e&&(n||a))throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);return e?{errorMap:e,description:s}:{errorMap:(i,c)=>{let{message:l}=t;return i.code==="invalid_enum_value"?{message:l??c.defaultError}:typeof c.data>"u"?{message:l??a??c.defaultError}:i.code!=="invalid_type"?{message:c.defaultError}:{message:l??n??c.defaultError}},description:s}}var _=class{get description(){return this._def.description}_getType(e){return F(e.data)}_getOrReturnCtx(e,n){return n||{common:e.parent.common,data:e.data,parsedType:F(e.data),schemaErrorMap:this._def.errorMap,path:e.path,parent:e.parent}}_processInputParams(e){return{status:new C,ctx:{common:e.parent.common,data:e.data,parsedType:F(e.data),schemaErrorMap:this._def.errorMap,path:e.path,parent:e.parent}}}_parseSync(e){let n=this._parse(e);if(Se(n))throw new Error("Synchronous parse encountered promise.");return n}_parseAsync(e){let n=this._parse(e);return Promise.resolve(n)}parse(e,n){let a=this.safeParse(e,n);if(a.success)return a.data;throw a.error}safeParse(e,n){let a={common:{issues:[],async:n?.async??!1,contextualErrorMap:n?.errorMap},path:n?.path||[],schemaErrorMap:this._def.errorMap,parent:null,data:e,parsedType:F(e)},s=this._parseSync({data:e,path:a.path,parent:a});return St(a,s)}"~validate"(e){let n={common:{issues:[],async:!!this["~standard"].async},path:[],schemaErrorMap:this._def.errorMap,parent:null,data:e,parsedType:F(e)};if(!this["~standard"].async)try{let a=this._parseSync({data:e,path:[],parent:n});return Y(a)?{value:a.value}:{issues:n.common.issues}}catch(a){a?.message?.toLowerCase()?.includes("encountered")&&(this["~standard"].async=!0),n.common={issues:[],async:!0}}return this._parseAsync({data:e,path:[],parent:n}).then(a=>Y(a)?{value:a.value}:{issues:n.common.issues})}async parseAsync(e,n){let a=await this.safeParseAsync(e,n);if(a.success)return a.data;throw a.error}async safeParseAsync(e,n){let a={common:{issues:[],contextualErrorMap:n?.errorMap,async:!0},path:n?.path||[],schemaErrorMap:this._def.errorMap,parent:null,data:e,parsedType:F(e)},s=this._parse({data:e,path:a.path,parent:a}),o=await(Se(s)?s:Promise.resolve(s));return St(a,o)}refine(e,n){let a=s=>typeof n=="string"||typeof n>"u"?{message:n}:typeof n=="function"?n(s):n;return this._refinement((s,o)=>{let i=e(s),c=()=>o.addIssue({code:u.custom,...a(s)});return typeof Promise<"u"&&i instanceof Promise?i.then(l=>l?!0:(c(),!1)):i?!0:(c(),!1)})}refinement(e,n){return this._refinement((a,s)=>e(a)?!0:(s.addIssue(typeof n=="function"?n(a,s):n),!1))}_refinement(e){return new U({schema:this,typeName:w.ZodEffects,effect:{type:"refinement",refinement:e}})}superRefine(e){return this._refinement(e)}constructor(e){this.spa=this.safeParseAsync,this._def=e,this.parse=this.parse.bind(this),this.safeParse=this.safeParse.bind(this),this.parseAsync=this.parseAsync.bind(this),this.safeParseAsync=this.safeParseAsync.bind(this),this.spa=this.spa.bind(this),this.refine=this.refine.bind(this),this.refinement=this.refinement.bind(this),this.superRefine=this.superRefine.bind(this),this.optional=this.optional.bind(this),this.nullable=this.nullable.bind(this),this.nullish=this.nullish.bind(this),this.array=this.array.bind(this),this.promise=this.promise.bind(this),this.or=this.or.bind(this),this.and=this.and.bind(this),this.transform=this.transform.bind(this),this.brand=this.brand.bind(this),this.default=this.default.bind(this),this.catch=this.catch.bind(this),this.describe=this.describe.bind(this),this.pipe=this.pipe.bind(this),this.readonly=this.readonly.bind(this),this.isNullable=this.isNullable.bind(this),this.isOptional=this.isOptional.bind(this),this["~standard"]={version:1,vendor:"zod",validate:n=>this["~validate"](n)}}optional(){return q.create(this,this._def)}nullable(){return W.create(this,this._def)}nullish(){return this.nullable().optional()}array(){return X.create(this)}promise(){return te.create(this,this._def)}or(e){return de.create([this,e],this._def)}and(e){return ue.create(this,e,this._def)}transform(e){return new U({...S(this._def),schema:this,typeName:w.ZodEffects,effect:{type:"transform",transform:e}})}default(e){let n=typeof e=="function"?e:()=>e;return new ge({...S(this._def),innerType:this,defaultValue:n,typeName:w.ZodDefault})}brand(){return new Me({typeName:w.ZodBranded,type:this,...S(this._def)})}catch(e){let n=typeof e=="function"?e:()=>e;return new ye({...S(this._def),innerType:this,catchValue:n,typeName:w.ZodCatch})}describe(e){let n=this.constructor;return new n({...this._def,description:e})}pipe(e){return Ve.create(this,e)}readonly(){return xe.create(this)}isOptional(){return this.safeParse(void 0).success}isNullable(){return this.safeParse(null).success}},ln=/^c[^\s-]{8,}$/i,dn=/^[0-9a-z]+$/,un=/^[0-9A-HJKMNP-TV-Z]{26}$/i,pn=/^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i,mn=/^[a-z0-9_-]{21}$/i,fn=/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/,hn=/^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/,gn=/^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i,yn="^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$",lt,xn=/^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,vn=/^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/,bn=/^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/,kn=/^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,wn=/^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/,Sn=/^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/,jt="((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))",_n=new RegExp(`^${jt}$`);function It(t){let e="[0-5]\\d";t.precision?e=`${e}\\.\\d{${t.precision}}`:t.precision==null&&(e=`${e}(\\.\\d+)?`);let n=t.precision?"+":"?";return`([01]\\d|2[0-3]):[0-5]\\d(:${e})${n}`}function jn(t){return new RegExp(`^${It(t)}$`)}function Et(t){let e=`${jt}T${It(t)}`,n=[];return n.push(t.local?"Z?":"Z"),t.offset&&n.push("([+-]\\d{2}:?\\d{2})"),e=`${e}(${n.join("|")})`,new RegExp(`^${e}$`)}function In(t,e){return!!((e==="v4"||!e)&&xn.test(t)||(e==="v6"||!e)&&bn.test(t))}function En(t,e){if(!fn.test(t))return!1;try{let[n]=t.split(".");if(!n)return!1;let a=n.replace(/-/g,"+").replace(/_/g,"/").padEnd(n.length+(4-n.length%4)%4,"="),s=JSON.parse(atob(a));return!(typeof s!="object"||s===null||"typ"in s&&s?.typ!=="JWT"||!s.alg||e&&s.alg!==e)}catch{return!1}}function An(t,e){return!!((e==="v4"||!e)&&vn.test(t)||(e==="v6"||!e)&&kn.test(t))}var Q=class t extends _{_parse(e){if(this._def.coerce&&(e.data=String(e.data)),this._getType(e)!==f.string){let o=this._getOrReturnCtx(e);return m(o,{code:u.invalid_type,expected:f.string,received:o.parsedType}),k}let a=new C,s;for(let o of this._def.checks)if(o.kind==="min")e.data.length<o.value&&(s=this._getOrReturnCtx(e,s),m(s,{code:u.too_small,minimum:o.value,type:"string",inclusive:!0,exact:!1,message:o.message}),a.dirty());else if(o.kind==="max")e.data.length>o.value&&(s=this._getOrReturnCtx(e,s),m(s,{code:u.too_big,maximum:o.value,type:"string",inclusive:!0,exact:!1,message:o.message}),a.dirty());else if(o.kind==="length"){let i=e.data.length>o.value,c=e.data.length<o.value;(i||c)&&(s=this._getOrReturnCtx(e,s),i?m(s,{code:u.too_big,maximum:o.value,type:"string",inclusive:!0,exact:!0,message:o.message}):c&&m(s,{code:u.too_small,minimum:o.value,type:"string",inclusive:!0,exact:!0,message:o.message}),a.dirty())}else if(o.kind==="email")gn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"email",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="emoji")lt||(lt=new RegExp(yn,"u")),lt.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"emoji",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="uuid")pn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"uuid",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="nanoid")mn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"nanoid",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="cuid")ln.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"cuid",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="cuid2")dn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"cuid2",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="ulid")un.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"ulid",code:u.invalid_string,message:o.message}),a.dirty());else if(o.kind==="url")try{new URL(e.data)}catch{s=this._getOrReturnCtx(e,s),m(s,{validation:"url",code:u.invalid_string,message:o.message}),a.dirty()}else o.kind==="regex"?(o.regex.lastIndex=0,o.regex.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"regex",code:u.invalid_string,message:o.message}),a.dirty())):o.kind==="trim"?e.data=e.data.trim():o.kind==="includes"?e.data.includes(o.value,o.position)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:{includes:o.value,position:o.position},message:o.message}),a.dirty()):o.kind==="toLowerCase"?e.data=e.data.toLowerCase():o.kind==="toUpperCase"?e.data=e.data.toUpperCase():o.kind==="startsWith"?e.data.startsWith(o.value)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:{startsWith:o.value},message:o.message}),a.dirty()):o.kind==="endsWith"?e.data.endsWith(o.value)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:{endsWith:o.value},message:o.message}),a.dirty()):o.kind==="datetime"?Et(o).test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:"datetime",message:o.message}),a.dirty()):o.kind==="date"?_n.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:"date",message:o.message}),a.dirty()):o.kind==="time"?jn(o).test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{code:u.invalid_string,validation:"time",message:o.message}),a.dirty()):o.kind==="duration"?hn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"duration",code:u.invalid_string,message:o.message}),a.dirty()):o.kind==="ip"?In(e.data,o.version)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"ip",code:u.invalid_string,message:o.message}),a.dirty()):o.kind==="jwt"?En(e.data,o.alg)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"jwt",code:u.invalid_string,message:o.message}),a.dirty()):o.kind==="cidr"?An(e.data,o.version)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"cidr",code:u.invalid_string,message:o.message}),a.dirty()):o.kind==="base64"?wn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"base64",code:u.invalid_string,message:o.message}),a.dirty()):o.kind==="base64url"?Sn.test(e.data)||(s=this._getOrReturnCtx(e,s),m(s,{validation:"base64url",code:u.invalid_string,message:o.message}),a.dirty()):j.assertNever(o);return{status:a.value,value:e.data}}_regex(e,n,a){return this.refinement(s=>e.test(s),{validation:n,code:u.invalid_string,...g.errToObj(a)})}_addCheck(e){return new t({...this._def,checks:[...this._def.checks,e]})}email(e){return this._addCheck({kind:"email",...g.errToObj(e)})}url(e){return this._addCheck({kind:"url",...g.errToObj(e)})}emoji(e){return this._addCheck({kind:"emoji",...g.errToObj(e)})}uuid(e){return this._addCheck({kind:"uuid",...g.errToObj(e)})}nanoid(e){return this._addCheck({kind:"nanoid",...g.errToObj(e)})}cuid(e){return this._addCheck({kind:"cuid",...g.errToObj(e)})}cuid2(e){return this._addCheck({kind:"cuid2",...g.errToObj(e)})}ulid(e){return this._addCheck({kind:"ulid",...g.errToObj(e)})}base64(e){return this._addCheck({kind:"base64",...g.errToObj(e)})}base64url(e){return this._addCheck({kind:"base64url",...g.errToObj(e)})}jwt(e){return this._addCheck({kind:"jwt",...g.errToObj(e)})}ip(e){return this._addCheck({kind:"ip",...g.errToObj(e)})}cidr(e){return this._addCheck({kind:"cidr",...g.errToObj(e)})}datetime(e){return typeof e=="string"?this._addCheck({kind:"datetime",precision:null,offset:!1,local:!1,message:e}):this._addCheck({kind:"datetime",precision:typeof e?.precision>"u"?null:e?.precision,offset:e?.offset??!1,local:e?.local??!1,...g.errToObj(e?.message)})}date(e){return this._addCheck({kind:"date",message:e})}time(e){return typeof e=="string"?this._addCheck({kind:"time",precision:null,message:e}):this._addCheck({kind:"time",precision:typeof e?.precision>"u"?null:e?.precision,...g.errToObj(e?.message)})}duration(e){return this._addCheck({kind:"duration",...g.errToObj(e)})}regex(e,n){return this._addCheck({kind:"regex",regex:e,...g.errToObj(n)})}includes(e,n){return this._addCheck({kind:"includes",value:e,position:n?.position,...g.errToObj(n?.message)})}startsWith(e,n){return this._addCheck({kind:"startsWith",value:e,...g.errToObj(n)})}endsWith(e,n){return this._addCheck({kind:"endsWith",value:e,...g.errToObj(n)})}min(e,n){return this._addCheck({kind:"min",value:e,...g.errToObj(n)})}max(e,n){return this._addCheck({kind:"max",value:e,...g.errToObj(n)})}length(e,n){return this._addCheck({kind:"length",value:e,...g.errToObj(n)})}nonempty(e){return this.min(1,g.errToObj(e))}trim(){return new t({...this._def,checks:[...this._def.checks,{kind:"trim"}]})}toLowerCase(){return new t({...this._def,checks:[...this._def.checks,{kind:"toLowerCase"}]})}toUpperCase(){return new t({...this._def,checks:[...this._def.checks,{kind:"toUpperCase"}]})}get isDatetime(){return!!this._def.checks.find(e=>e.kind==="datetime")}get isDate(){return!!this._def.checks.find(e=>e.kind==="date")}get isTime(){return!!this._def.checks.find(e=>e.kind==="time")}get isDuration(){return!!this._def.checks.find(e=>e.kind==="duration")}get isEmail(){return!!this._def.checks.find(e=>e.kind==="email")}get isURL(){return!!this._def.checks.find(e=>e.kind==="url")}get isEmoji(){return!!this._def.checks.find(e=>e.kind==="emoji")}get isUUID(){return!!this._def.checks.find(e=>e.kind==="uuid")}get isNANOID(){return!!this._def.checks.find(e=>e.kind==="nanoid")}get isCUID(){return!!this._def.checks.find(e=>e.kind==="cuid")}get isCUID2(){return!!this._def.checks.find(e=>e.kind==="cuid2")}get isULID(){return!!this._def.checks.find(e=>e.kind==="ulid")}get isIP(){return!!this._def.checks.find(e=>e.kind==="ip")}get isCIDR(){return!!this._def.checks.find(e=>e.kind==="cidr")}get isBase64(){return!!this._def.checks.find(e=>e.kind==="base64")}get isBase64url(){return!!this._def.checks.find(e=>e.kind==="base64url")}get minLength(){let e=null;for(let n of this._def.checks)n.kind==="min"&&(e===null||n.value>e)&&(e=n.value);return e}get maxLength(){let e=null;for(let n of this._def.checks)n.kind==="max"&&(e===null||n.value<e)&&(e=n.value);return e}};Q.create=t=>new Q({checks:[],typeName:w.ZodString,coerce:t?.coerce??!1,...S(t)});function Tn(t,e){let n=(t.toString().split(".")[1]||"").length,a=(e.toString().split(".")[1]||"").length,s=n>a?n:a,o=Number.parseInt(t.toFixed(s).replace(".","")),i=Number.parseInt(e.toFixed(s).replace(".",""));return o%i/10**s}var ae=class t extends _{constructor(){super(...arguments),this.min=this.gte,this.max=this.lte,this.step=this.multipleOf}_parse(e){if(this._def.coerce&&(e.data=Number(e.data)),this._getType(e)!==f.number){let o=this._getOrReturnCtx(e);return m(o,{code:u.invalid_type,expected:f.number,received:o.parsedType}),k}let a,s=new C;for(let o of this._def.checks)o.kind==="int"?j.isInteger(e.data)||(a=this._getOrReturnCtx(e,a),m(a,{code:u.invalid_type,expected:"integer",received:"float",message:o.message}),s.dirty()):o.kind==="min"?(o.inclusive?e.data<o.value:e.data<=o.value)&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.too_small,minimum:o.value,type:"number",inclusive:o.inclusive,exact:!1,message:o.message}),s.dirty()):o.kind==="max"?(o.inclusive?e.data>o.value:e.data>=o.value)&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.too_big,maximum:o.value,type:"number",inclusive:o.inclusive,exact:!1,message:o.message}),s.dirty()):o.kind==="multipleOf"?Tn(e.data,o.value)!==0&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.not_multiple_of,multipleOf:o.value,message:o.message}),s.dirty()):o.kind==="finite"?Number.isFinite(e.data)||(a=this._getOrReturnCtx(e,a),m(a,{code:u.not_finite,message:o.message}),s.dirty()):j.assertNever(o);return{status:s.value,value:e.data}}gte(e,n){return this.setLimit("min",e,!0,g.toString(n))}gt(e,n){return this.setLimit("min",e,!1,g.toString(n))}lte(e,n){return this.setLimit("max",e,!0,g.toString(n))}lt(e,n){return this.setLimit("max",e,!1,g.toString(n))}setLimit(e,n,a,s){return new t({...this._def,checks:[...this._def.checks,{kind:e,value:n,inclusive:a,message:g.toString(s)}]})}_addCheck(e){return new t({...this._def,checks:[...this._def.checks,e]})}int(e){return this._addCheck({kind:"int",message:g.toString(e)})}positive(e){return this._addCheck({kind:"min",value:0,inclusive:!1,message:g.toString(e)})}negative(e){return this._addCheck({kind:"max",value:0,inclusive:!1,message:g.toString(e)})}nonpositive(e){return this._addCheck({kind:"max",value:0,inclusive:!0,message:g.toString(e)})}nonnegative(e){return this._addCheck({kind:"min",value:0,inclusive:!0,message:g.toString(e)})}multipleOf(e,n){return this._addCheck({kind:"multipleOf",value:e,message:g.toString(n)})}finite(e){return this._addCheck({kind:"finite",message:g.toString(e)})}safe(e){return this._addCheck({kind:"min",inclusive:!0,value:Number.MIN_SAFE_INTEGER,message:g.toString(e)})._addCheck({kind:"max",inclusive:!0,value:Number.MAX_SAFE_INTEGER,message:g.toString(e)})}get minValue(){let e=null;for(let n of this._def.checks)n.kind==="min"&&(e===null||n.value>e)&&(e=n.value);return e}get maxValue(){let e=null;for(let n of this._def.checks)n.kind==="max"&&(e===null||n.value<e)&&(e=n.value);return e}get isInt(){return!!this._def.checks.find(e=>e.kind==="int"||e.kind==="multipleOf"&&j.isInteger(e.value))}get isFinite(){let e=null,n=null;for(let a of this._def.checks){if(a.kind==="finite"||a.kind==="int"||a.kind==="multipleOf")return!0;a.kind==="min"?(n===null||a.value>n)&&(n=a.value):a.kind==="max"&&(e===null||a.value<e)&&(e=a.value)}return Number.isFinite(n)&&Number.isFinite(e)}};ae.create=t=>new ae({checks:[],typeName:w.ZodNumber,coerce:t?.coerce||!1,...S(t)});var se=class t extends _{constructor(){super(...arguments),this.min=this.gte,this.max=this.lte}_parse(e){if(this._def.coerce)try{e.data=BigInt(e.data)}catch{return this._getInvalidInput(e)}if(this._getType(e)!==f.bigint)return this._getInvalidInput(e);let a,s=new C;for(let o of this._def.checks)o.kind==="min"?(o.inclusive?e.data<o.value:e.data<=o.value)&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.too_small,type:"bigint",minimum:o.value,inclusive:o.inclusive,message:o.message}),s.dirty()):o.kind==="max"?(o.inclusive?e.data>o.value:e.data>=o.value)&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.too_big,type:"bigint",maximum:o.value,inclusive:o.inclusive,message:o.message}),s.dirty()):o.kind==="multipleOf"?e.data%o.value!==BigInt(0)&&(a=this._getOrReturnCtx(e,a),m(a,{code:u.not_multiple_of,multipleOf:o.value,message:o.message}),s.dirty()):j.assertNever(o);return{status:s.value,value:e.data}}_getInvalidInput(e){let n=this._getOrReturnCtx(e);return m(n,{code:u.invalid_type,expected:f.bigint,received:n.parsedType}),k}gte(e,n){return this.setLimit("min",e,!0,g.toString(n))}gt(e,n){return this.setLimit("min",e,!1,g.toString(n))}lte(e,n){return this.setLimit("max",e,!0,g.toString(n))}lt(e,n){return this.setLimit("max",e,!1,g.toString(n))}setLimit(e,n,a,s){return new t({...this._def,checks:[...this._def.checks,{kind:e,value:n,inclusive:a,message:g.toString(s)}]})}_addCheck(e){return new t({...this._def,checks:[...this._def.checks,e]})}positive(e){return this._addCheck({kind:"min",value:BigInt(0),inclusive:!1,message:g.toString(e)})}negative(e){return this._addCheck({kind:"max",value:BigInt(0),inclusive:!1,message:g.toString(e)})}nonpositive(e){return this._addCheck({kind:"max",value:BigInt(0),inclusive:!0,message:g.toString(e)})}nonnegative(e){return this._addCheck({kind:"min",value:BigInt(0),inclusive:!0,message:g.toString(e)})}multipleOf(e,n){return this._addCheck({kind:"multipleOf",value:e,message:g.toString(n)})}get minValue(){let e=null;for(let n of this._def.checks)n.kind==="min"&&(e===null||n.value>e)&&(e=n.value);return e}get maxValue(){let e=null;for(let n of this._def.checks)n.kind==="max"&&(e===null||n.value<e)&&(e=n.value);return e}};se.create=t=>new se({checks:[],typeName:w.ZodBigInt,coerce:t?.coerce??!1,...S(t)});var oe=class extends _{_parse(e){if(this._def.coerce&&(e.data=!!e.data),this._getType(e)!==f.boolean){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.boolean,received:a.parsedType}),k}return O(e.data)}};oe.create=t=>new oe({typeName:w.ZodBoolean,coerce:t?.coerce||!1,...S(t)});var ie=class t extends _{_parse(e){if(this._def.coerce&&(e.data=new Date(e.data)),this._getType(e)!==f.date){let o=this._getOrReturnCtx(e);return m(o,{code:u.invalid_type,expected:f.date,received:o.parsedType}),k}if(Number.isNaN(e.data.getTime())){let o=this._getOrReturnCtx(e);return m(o,{code:u.invalid_date}),k}let a=new C,s;for(let o of this._def.checks)o.kind==="min"?e.data.getTime()<o.value&&(s=this._getOrReturnCtx(e,s),m(s,{code:u.too_small,message:o.message,inclusive:!0,exact:!1,minimum:o.value,type:"date"}),a.dirty()):o.kind==="max"?e.data.getTime()>o.value&&(s=this._getOrReturnCtx(e,s),m(s,{code:u.too_big,message:o.message,inclusive:!0,exact:!1,maximum:o.value,type:"date"}),a.dirty()):j.assertNever(o);return{status:a.value,value:new Date(e.data.getTime())}}_addCheck(e){return new t({...this._def,checks:[...this._def.checks,e]})}min(e,n){return this._addCheck({kind:"min",value:e.getTime(),message:g.toString(n)})}max(e,n){return this._addCheck({kind:"max",value:e.getTime(),message:g.toString(n)})}get minDate(){let e=null;for(let n of this._def.checks)n.kind==="min"&&(e===null||n.value>e)&&(e=n.value);return e!=null?new Date(e):null}get maxDate(){let e=null;for(let n of this._def.checks)n.kind==="max"&&(e===null||n.value<e)&&(e=n.value);return e!=null?new Date(e):null}};ie.create=t=>new ie({checks:[],coerce:t?.coerce||!1,typeName:w.ZodDate,...S(t)});var je=class extends _{_parse(e){if(this._getType(e)!==f.symbol){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.symbol,received:a.parsedType}),k}return O(e.data)}};je.create=t=>new je({typeName:w.ZodSymbol,...S(t)});var ce=class extends _{_parse(e){if(this._getType(e)!==f.undefined){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.undefined,received:a.parsedType}),k}return O(e.data)}};ce.create=t=>new ce({typeName:w.ZodUndefined,...S(t)});var le=class extends _{_parse(e){if(this._getType(e)!==f.null){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.null,received:a.parsedType}),k}return O(e.data)}};le.create=t=>new le({typeName:w.ZodNull,...S(t)});var ee=class extends _{constructor(){super(...arguments),this._any=!0}_parse(e){return O(e.data)}};ee.create=t=>new ee({typeName:w.ZodAny,...S(t)});var G=class extends _{constructor(){super(...arguments),this._unknown=!0}_parse(e){return O(e.data)}};G.create=t=>new G({typeName:w.ZodUnknown,...S(t)});var Z=class extends _{_parse(e){let n=this._getOrReturnCtx(e);return m(n,{code:u.invalid_type,expected:f.never,received:n.parsedType}),k}};Z.create=t=>new Z({typeName:w.ZodNever,...S(t)});var Ie=class extends _{_parse(e){if(this._getType(e)!==f.undefined){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.void,received:a.parsedType}),k}return O(e.data)}};Ie.create=t=>new Ie({typeName:w.ZodVoid,...S(t)});var X=class t extends _{_parse(e){let{ctx:n,status:a}=this._processInputParams(e),s=this._def;if(n.parsedType!==f.array)return m(n,{code:u.invalid_type,expected:f.array,received:n.parsedType}),k;if(s.exactLength!==null){let i=n.data.length>s.exactLength.value,c=n.data.length<s.exactLength.value;(i||c)&&(m(n,{code:i?u.too_big:u.too_small,minimum:c?s.exactLength.value:void 0,maximum:i?s.exactLength.value:void 0,type:"array",inclusive:!0,exact:!0,message:s.exactLength.message}),a.dirty())}if(s.minLength!==null&&n.data.length<s.minLength.value&&(m(n,{code:u.too_small,minimum:s.minLength.value,type:"array",inclusive:!0,exact:!1,message:s.minLength.message}),a.dirty()),s.maxLength!==null&&n.data.length>s.maxLength.value&&(m(n,{code:u.too_big,maximum:s.maxLength.value,type:"array",inclusive:!0,exact:!1,message:s.maxLength.message}),a.dirty()),n.common.async)return Promise.all([...n.data].map((i,c)=>s.type._parseAsync(new $(n,i,n.path,c)))).then(i=>C.mergeArray(a,i));let o=[...n.data].map((i,c)=>s.type._parseSync(new $(n,i,n.path,c)));return C.mergeArray(a,o)}get element(){return this._def.type}min(e,n){return new t({...this._def,minLength:{value:e,message:g.toString(n)}})}max(e,n){return new t({...this._def,maxLength:{value:e,message:g.toString(n)}})}length(e,n){return new t({...this._def,exactLength:{value:e,message:g.toString(n)}})}nonempty(e){return this.min(1,e)}};X.create=(t,e)=>new X({type:t,minLength:null,maxLength:null,exactLength:null,typeName:w.ZodArray,...S(e)});function _e(t){if(t instanceof z){let e={};for(let n in t.shape){let a=t.shape[n];e[n]=q.create(_e(a))}return new z({...t._def,shape:()=>e})}else return t instanceof X?new X({...t._def,type:_e(t.element)}):t instanceof q?q.create(_e(t.unwrap())):t instanceof W?W.create(_e(t.unwrap())):t instanceof B?B.create(t.items.map(e=>_e(e))):t}var z=class t extends _{constructor(){super(...arguments),this._cached=null,this.nonstrict=this.passthrough,this.augment=this.extend}_getCached(){if(this._cached!==null)return this._cached;let e=this._def.shape(),n=j.objectKeys(e);return this._cached={shape:e,keys:n},this._cached}_parse(e){if(this._getType(e)!==f.object){let d=this._getOrReturnCtx(e);return m(d,{code:u.invalid_type,expected:f.object,received:d.parsedType}),k}let{status:a,ctx:s}=this._processInputParams(e),{shape:o,keys:i}=this._getCached(),c=[];if(!(this._def.catchall instanceof Z&&this._def.unknownKeys==="strip"))for(let d in s.data)i.includes(d)||c.push(d);let l=[];for(let d of i){let h=o[d],v=s.data[d];l.push({key:{status:"valid",value:d},value:h._parse(new $(s,v,s.path,d)),alwaysSet:d in s.data})}if(this._def.catchall instanceof Z){let d=this._def.unknownKeys;if(d==="passthrough")for(let h of c)l.push({key:{status:"valid",value:h},value:{status:"valid",value:s.data[h]}});else if(d==="strict")c.length>0&&(m(s,{code:u.unrecognized_keys,keys:c}),a.dirty());else if(d!=="strip")throw new Error("Internal ZodObject error: invalid unknownKeys value.")}else{let d=this._def.catchall;for(let h of c){let v=s.data[h];l.push({key:{status:"valid",value:h},value:d._parse(new $(s,v,s.path,h)),alwaysSet:h in s.data})}}return s.common.async?Promise.resolve().then(async()=>{let d=[];for(let h of l){let v=await h.key,x=await h.value;d.push({key:v,value:x,alwaysSet:h.alwaysSet})}return d}).then(d=>C.mergeObjectSync(a,d)):C.mergeObjectSync(a,l)}get shape(){return this._def.shape()}strict(e){return g.errToObj,new t({...this._def,unknownKeys:"strict",...e!==void 0?{errorMap:(n,a)=>{let s=this._def.errorMap?.(n,a).message??a.defaultError;return n.code==="unrecognized_keys"?{message:g.errToObj(e).message??s}:{message:s}}}:{}})}strip(){return new t({...this._def,unknownKeys:"strip"})}passthrough(){return new t({...this._def,unknownKeys:"passthrough"})}extend(e){return new t({...this._def,shape:()=>({...this._def.shape(),...e})})}merge(e){return new t({unknownKeys:e._def.unknownKeys,catchall:e._def.catchall,shape:()=>({...this._def.shape(),...e._def.shape()}),typeName:w.ZodObject})}setKey(e,n){return this.augment({[e]:n})}catchall(e){return new t({...this._def,catchall:e})}pick(e){let n={};for(let a of j.objectKeys(e))e[a]&&this.shape[a]&&(n[a]=this.shape[a]);return new t({...this._def,shape:()=>n})}omit(e){let n={};for(let a of j.objectKeys(this.shape))e[a]||(n[a]=this.shape[a]);return new t({...this._def,shape:()=>n})}deepPartial(){return _e(this)}partial(e){let n={};for(let a of j.objectKeys(this.shape)){let s=this.shape[a];e&&!e[a]?n[a]=s:n[a]=s.optional()}return new t({...this._def,shape:()=>n})}required(e){let n={};for(let a of j.objectKeys(this.shape))if(e&&!e[a])n[a]=this.shape[a];else{let o=this.shape[a];for(;o instanceof q;)o=o._def.innerType;n[a]=o}return new t({...this._def,shape:()=>n})}keyof(){return At(j.objectKeys(this.shape))}};z.create=(t,e)=>new z({shape:()=>t,unknownKeys:"strip",catchall:Z.create(),typeName:w.ZodObject,...S(e)});z.strictCreate=(t,e)=>new z({shape:()=>t,unknownKeys:"strict",catchall:Z.create(),typeName:w.ZodObject,...S(e)});z.lazycreate=(t,e)=>new z({shape:t,unknownKeys:"strip",catchall:Z.create(),typeName:w.ZodObject,...S(e)});var de=class extends _{_parse(e){let{ctx:n}=this._processInputParams(e),a=this._def.options;function s(o){for(let c of o)if(c.result.status==="valid")return c.result;for(let c of o)if(c.result.status==="dirty")return n.common.issues.push(...c.ctx.common.issues),c.result;let i=o.map(c=>new L(c.ctx.common.issues));return m(n,{code:u.invalid_union,unionErrors:i}),k}if(n.common.async)return Promise.all(a.map(async o=>{let i={...n,common:{...n.common,issues:[]},parent:null};return{result:await o._parseAsync({data:n.data,path:n.path,parent:i}),ctx:i}})).then(s);{let o,i=[];for(let l of a){let d={...n,common:{...n.common,issues:[]},parent:null},h=l._parseSync({data:n.data,path:n.path,parent:d});if(h.status==="valid")return h;h.status==="dirty"&&!o&&(o={result:h,ctx:d}),d.common.issues.length&&i.push(d.common.issues)}if(o)return n.common.issues.push(...o.ctx.common.issues),o.result;let c=i.map(l=>new L(l));return m(n,{code:u.invalid_union,unionErrors:c}),k}}get options(){return this._def.options}};de.create=(t,e)=>new de({options:t,typeName:w.ZodUnion,...S(e)});var K=t=>t instanceof pe?K(t.schema):t instanceof U?K(t.innerType()):t instanceof me?[t.value]:t instanceof fe?t.options:t instanceof he?j.objectValues(t.enum):t instanceof ge?K(t._def.innerType):t instanceof ce?[void 0]:t instanceof le?[null]:t instanceof q?[void 0,...K(t.unwrap())]:t instanceof W?[null,...K(t.unwrap())]:t instanceof Me||t instanceof xe?K(t.unwrap()):t instanceof ye?K(t._def.innerType):[],Xe=class t extends _{_parse(e){let{ctx:n}=this._processInputParams(e);if(n.parsedType!==f.object)return m(n,{code:u.invalid_type,expected:f.object,received:n.parsedType}),k;let a=this.discriminator,s=n.data[a],o=this.optionsMap.get(s);return o?n.common.async?o._parseAsync({data:n.data,path:n.path,parent:n}):o._parseSync({data:n.data,path:n.path,parent:n}):(m(n,{code:u.invalid_union_discriminator,options:Array.from(this.optionsMap.keys()),path:[a]}),k)}get discriminator(){return this._def.discriminator}get options(){return this._def.options}get optionsMap(){return this._def.optionsMap}static create(e,n,a){let s=new Map;for(let o of n){let i=K(o.shape[e]);if(!i.length)throw new Error(`A discriminator value for key \`${e}\` could not be extracted from all schema options`);for(let c of i){if(s.has(c))throw new Error(`Discriminator property ${String(e)} has duplicate value ${String(c)}`);s.set(c,o)}}return new t({typeName:w.ZodDiscriminatedUnion,discriminator:e,options:n,optionsMap:s,...S(a)})}};function dt(t,e){let n=F(t),a=F(e);if(t===e)return{valid:!0,data:t};if(n===f.object&&a===f.object){let s=j.objectKeys(e),o=j.objectKeys(t).filter(c=>s.indexOf(c)!==-1),i={...t,...e};for(let c of o){let l=dt(t[c],e[c]);if(!l.valid)return{valid:!1};i[c]=l.data}return{valid:!0,data:i}}else if(n===f.array&&a===f.array){if(t.length!==e.length)return{valid:!1};let s=[];for(let o=0;o<t.length;o++){let i=t[o],c=e[o],l=dt(i,c);if(!l.valid)return{valid:!1};s.push(l.data)}return{valid:!0,data:s}}else return n===f.date&&a===f.date&&+t==+e?{valid:!0,data:t}:{valid:!1}}var ue=class extends _{_parse(e){let{status:n,ctx:a}=this._processInputParams(e),s=(o,i)=>{if(Ke(o)||Ke(i))return k;let c=dt(o.value,i.value);return c.valid?((Ge(o)||Ge(i))&&n.dirty(),{status:n.value,value:c.data}):(m(a,{code:u.invalid_intersection_types}),k)};return a.common.async?Promise.all([this._def.left._parseAsync({data:a.data,path:a.path,parent:a}),this._def.right._parseAsync({data:a.data,path:a.path,parent:a})]).then(([o,i])=>s(o,i)):s(this._def.left._parseSync({data:a.data,path:a.path,parent:a}),this._def.right._parseSync({data:a.data,path:a.path,parent:a}))}};ue.create=(t,e,n)=>new ue({left:t,right:e,typeName:w.ZodIntersection,...S(n)});var B=class t extends _{_parse(e){let{status:n,ctx:a}=this._processInputParams(e);if(a.parsedType!==f.array)return m(a,{code:u.invalid_type,expected:f.array,received:a.parsedType}),k;if(a.data.length<this._def.items.length)return m(a,{code:u.too_small,minimum:this._def.items.length,inclusive:!0,exact:!1,type:"array"}),k;!this._def.rest&&a.data.length>this._def.items.length&&(m(a,{code:u.too_big,maximum:this._def.items.length,inclusive:!0,exact:!1,type:"array"}),n.dirty());let o=[...a.data].map((i,c)=>{let l=this._def.items[c]||this._def.rest;return l?l._parse(new $(a,i,a.path,c)):null}).filter(i=>!!i);return a.common.async?Promise.all(o).then(i=>C.mergeArray(n,i)):C.mergeArray(n,o)}get items(){return this._def.items}rest(e){return new t({...this._def,rest:e})}};B.create=(t,e)=>{if(!Array.isArray(t))throw new Error("You must pass an array of schemas to z.tuple([ ... ])");return new B({items:t,typeName:w.ZodTuple,rest:null,...S(e)})};var Ye=class t extends _{get keySchema(){return this._def.keyType}get valueSchema(){return this._def.valueType}_parse(e){let{status:n,ctx:a}=this._processInputParams(e);if(a.parsedType!==f.object)return m(a,{code:u.invalid_type,expected:f.object,received:a.parsedType}),k;let s=[],o=this._def.keyType,i=this._def.valueType;for(let c in a.data)s.push({key:o._parse(new $(a,c,a.path,c)),value:i._parse(new $(a,a.data[c],a.path,c)),alwaysSet:c in a.data});return a.common.async?C.mergeObjectAsync(n,s):C.mergeObjectSync(n,s)}get element(){return this._def.valueType}static create(e,n,a){return n instanceof _?new t({keyType:e,valueType:n,typeName:w.ZodRecord,...S(a)}):new t({keyType:Q.create(),valueType:e,typeName:w.ZodRecord,...S(n)})}},Ee=class extends _{get keySchema(){return this._def.keyType}get valueSchema(){return this._def.valueType}_parse(e){let{status:n,ctx:a}=this._processInputParams(e);if(a.parsedType!==f.map)return m(a,{code:u.invalid_type,expected:f.map,received:a.parsedType}),k;let s=this._def.keyType,o=this._def.valueType,i=[...a.data.entries()].map(([c,l],d)=>({key:s._parse(new $(a,c,a.path,[d,"key"])),value:o._parse(new $(a,l,a.path,[d,"value"]))}));if(a.common.async){let c=new Map;return Promise.resolve().then(async()=>{for(let l of i){let d=await l.key,h=await l.value;if(d.status==="aborted"||h.status==="aborted")return k;(d.status==="dirty"||h.status==="dirty")&&n.dirty(),c.set(d.value,h.value)}return{status:n.value,value:c}})}else{let c=new Map;for(let l of i){let d=l.key,h=l.value;if(d.status==="aborted"||h.status==="aborted")return k;(d.status==="dirty"||h.status==="dirty")&&n.dirty(),c.set(d.value,h.value)}return{status:n.value,value:c}}}};Ee.create=(t,e,n)=>new Ee({valueType:e,keyType:t,typeName:w.ZodMap,...S(n)});var Ae=class t extends _{_parse(e){let{status:n,ctx:a}=this._processInputParams(e);if(a.parsedType!==f.set)return m(a,{code:u.invalid_type,expected:f.set,received:a.parsedType}),k;let s=this._def;s.minSize!==null&&a.data.size<s.minSize.value&&(m(a,{code:u.too_small,minimum:s.minSize.value,type:"set",inclusive:!0,exact:!1,message:s.minSize.message}),n.dirty()),s.maxSize!==null&&a.data.size>s.maxSize.value&&(m(a,{code:u.too_big,maximum:s.maxSize.value,type:"set",inclusive:!0,exact:!1,message:s.maxSize.message}),n.dirty());let o=this._def.valueType;function i(l){let d=new Set;for(let h of l){if(h.status==="aborted")return k;h.status==="dirty"&&n.dirty(),d.add(h.value)}return{status:n.value,value:d}}let c=[...a.data.values()].map((l,d)=>o._parse(new $(a,l,a.path,d)));return a.common.async?Promise.all(c).then(l=>i(l)):i(c)}min(e,n){return new t({...this._def,minSize:{value:e,message:g.toString(n)}})}max(e,n){return new t({...this._def,maxSize:{value:e,message:g.toString(n)}})}size(e,n){return this.min(e,n).max(e,n)}nonempty(e){return this.min(1,e)}};Ae.create=(t,e)=>new Ae({valueType:t,minSize:null,maxSize:null,typeName:w.ZodSet,...S(e)});var Qe=class t extends _{constructor(){super(...arguments),this.validate=this.implement}_parse(e){let{ctx:n}=this._processInputParams(e);if(n.parsedType!==f.function)return m(n,{code:u.invalid_type,expected:f.function,received:n.parsedType}),k;function a(c,l){return Ne({data:c,path:n.path,errorMaps:[n.common.contextualErrorMap,n.schemaErrorMap,we(),H].filter(d=>!!d),issueData:{code:u.invalid_arguments,argumentsError:l}})}function s(c,l){return Ne({data:c,path:n.path,errorMaps:[n.common.contextualErrorMap,n.schemaErrorMap,we(),H].filter(d=>!!d),issueData:{code:u.invalid_return_type,returnTypeError:l}})}let o={errorMap:n.common.contextualErrorMap},i=n.data;if(this._def.returns instanceof te){let c=this;return O(async function(...l){let d=new L([]),h=await c._def.args.parseAsync(l,o).catch(I=>{throw d.addIssue(a(l,I)),d}),v=await Reflect.apply(i,this,h);return await c._def.returns._def.type.parseAsync(v,o).catch(I=>{throw d.addIssue(s(v,I)),d})})}else{let c=this;return O(function(...l){let d=c._def.args.safeParse(l,o);if(!d.success)throw new L([a(l,d.error)]);let h=Reflect.apply(i,this,d.data),v=c._def.returns.safeParse(h,o);if(!v.success)throw new L([s(h,v.error)]);return v.data})}}parameters(){return this._def.args}returnType(){return this._def.returns}args(...e){return new t({...this._def,args:B.create(e).rest(G.create())})}returns(e){return new t({...this._def,returns:e})}implement(e){return this.parse(e)}strictImplement(e){return this.parse(e)}static create(e,n,a){return new t({args:e||B.create([]).rest(G.create()),returns:n||G.create(),typeName:w.ZodFunction,...S(a)})}},pe=class extends _{get schema(){return this._def.getter()}_parse(e){let{ctx:n}=this._processInputParams(e);return this._def.getter()._parse({data:n.data,path:n.path,parent:n})}};pe.create=(t,e)=>new pe({getter:t,typeName:w.ZodLazy,...S(e)});var me=class extends _{_parse(e){if(e.data!==this._def.value){let n=this._getOrReturnCtx(e);return m(n,{received:n.data,code:u.invalid_literal,expected:this._def.value}),k}return{status:"valid",value:e.data}}get value(){return this._def.value}};me.create=(t,e)=>new me({value:t,typeName:w.ZodLiteral,...S(e)});function At(t,e){return new fe({values:t,typeName:w.ZodEnum,...S(e)})}var fe=class t extends _{_parse(e){if(typeof e.data!="string"){let n=this._getOrReturnCtx(e),a=this._def.values;return m(n,{expected:j.joinValues(a),received:n.parsedType,code:u.invalid_type}),k}if(this._cache||(this._cache=new Set(this._def.values)),!this._cache.has(e.data)){let n=this._getOrReturnCtx(e),a=this._def.values;return m(n,{received:n.data,code:u.invalid_enum_value,options:a}),k}return O(e.data)}get options(){return this._def.values}get enum(){let e={};for(let n of this._def.values)e[n]=n;return e}get Values(){let e={};for(let n of this._def.values)e[n]=n;return e}get Enum(){let e={};for(let n of this._def.values)e[n]=n;return e}extract(e,n=this._def){return t.create(e,{...this._def,...n})}exclude(e,n=this._def){return t.create(this.options.filter(a=>!e.includes(a)),{...this._def,...n})}};fe.create=At;var he=class extends _{_parse(e){let n=j.getValidEnumValues(this._def.values),a=this._getOrReturnCtx(e);if(a.parsedType!==f.string&&a.parsedType!==f.number){let s=j.objectValues(n);return m(a,{expected:j.joinValues(s),received:a.parsedType,code:u.invalid_type}),k}if(this._cache||(this._cache=new Set(j.getValidEnumValues(this._def.values))),!this._cache.has(e.data)){let s=j.objectValues(n);return m(a,{received:a.data,code:u.invalid_enum_value,options:s}),k}return O(e.data)}get enum(){return this._def.values}};he.create=(t,e)=>new he({values:t,typeName:w.ZodNativeEnum,...S(e)});var te=class extends _{unwrap(){return this._def.type}_parse(e){let{ctx:n}=this._processInputParams(e);if(n.parsedType!==f.promise&&n.common.async===!1)return m(n,{code:u.invalid_type,expected:f.promise,received:n.parsedType}),k;let a=n.parsedType===f.promise?n.data:Promise.resolve(n.data);return O(a.then(s=>this._def.type.parseAsync(s,{path:n.path,errorMap:n.common.contextualErrorMap})))}};te.create=(t,e)=>new te({type:t,typeName:w.ZodPromise,...S(e)});var U=class extends _{innerType(){return this._def.schema}sourceType(){return this._def.schema._def.typeName===w.ZodEffects?this._def.schema.sourceType():this._def.schema}_parse(e){let{status:n,ctx:a}=this._processInputParams(e),s=this._def.effect||null,o={addIssue:i=>{m(a,i),i.fatal?n.abort():n.dirty()},get path(){return a.path}};if(o.addIssue=o.addIssue.bind(o),s.type==="preprocess"){let i=s.transform(a.data,o);if(a.common.async)return Promise.resolve(i).then(async c=>{if(n.value==="aborted")return k;let l=await this._def.schema._parseAsync({data:c,path:a.path,parent:a});return l.status==="aborted"?k:l.status==="dirty"?ne(l.value):n.value==="dirty"?ne(l.value):l});{if(n.value==="aborted")return k;let c=this._def.schema._parseSync({data:i,path:a.path,parent:a});return c.status==="aborted"?k:c.status==="dirty"?ne(c.value):n.value==="dirty"?ne(c.value):c}}if(s.type==="refinement"){let i=c=>{let l=s.refinement(c,o);if(a.common.async)return Promise.resolve(l);if(l instanceof Promise)throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");return c};if(a.common.async===!1){let c=this._def.schema._parseSync({data:a.data,path:a.path,parent:a});return c.status==="aborted"?k:(c.status==="dirty"&&n.dirty(),i(c.value),{status:n.value,value:c.value})}else return this._def.schema._parseAsync({data:a.data,path:a.path,parent:a}).then(c=>c.status==="aborted"?k:(c.status==="dirty"&&n.dirty(),i(c.value).then(()=>({status:n.value,value:c.value}))))}if(s.type==="transform")if(a.common.async===!1){let i=this._def.schema._parseSync({data:a.data,path:a.path,parent:a});if(!Y(i))return k;let c=s.transform(i.value,o);if(c instanceof Promise)throw new Error("Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.");return{status:n.value,value:c}}else return this._def.schema._parseAsync({data:a.data,path:a.path,parent:a}).then(i=>Y(i)?Promise.resolve(s.transform(i.value,o)).then(c=>({status:n.value,value:c})):k);j.assertNever(s)}};U.create=(t,e,n)=>new U({schema:t,typeName:w.ZodEffects,effect:e,...S(n)});U.createWithPreprocess=(t,e,n)=>new U({schema:e,effect:{type:"preprocess",transform:t},typeName:w.ZodEffects,...S(n)});var q=class extends _{_parse(e){return this._getType(e)===f.undefined?O(void 0):this._def.innerType._parse(e)}unwrap(){return this._def.innerType}};q.create=(t,e)=>new q({innerType:t,typeName:w.ZodOptional,...S(e)});var W=class extends _{_parse(e){return this._getType(e)===f.null?O(null):this._def.innerType._parse(e)}unwrap(){return this._def.innerType}};W.create=(t,e)=>new W({innerType:t,typeName:w.ZodNullable,...S(e)});var ge=class extends _{_parse(e){let{ctx:n}=this._processInputParams(e),a=n.data;return n.parsedType===f.undefined&&(a=this._def.defaultValue()),this._def.innerType._parse({data:a,path:n.path,parent:n})}removeDefault(){return this._def.innerType}};ge.create=(t,e)=>new ge({innerType:t,typeName:w.ZodDefault,defaultValue:typeof e.default=="function"?e.default:()=>e.default,...S(e)});var ye=class extends _{_parse(e){let{ctx:n}=this._processInputParams(e),a={...n,common:{...n.common,issues:[]}},s=this._def.innerType._parse({data:a.data,path:a.path,parent:{...a}});return Se(s)?s.then(o=>({status:"valid",value:o.status==="valid"?o.value:this._def.catchValue({get error(){return new L(a.common.issues)},input:a.data})})):{status:"valid",value:s.status==="valid"?s.value:this._def.catchValue({get error(){return new L(a.common.issues)},input:a.data})}}removeCatch(){return this._def.innerType}};ye.create=(t,e)=>new ye({innerType:t,typeName:w.ZodCatch,catchValue:typeof e.catch=="function"?e.catch:()=>e.catch,...S(e)});var Te=class extends _{_parse(e){if(this._getType(e)!==f.nan){let a=this._getOrReturnCtx(e);return m(a,{code:u.invalid_type,expected:f.nan,received:a.parsedType}),k}return{status:"valid",value:e.data}}};Te.create=t=>new Te({typeName:w.ZodNaN,...S(t)});var Rn=Symbol("zod_brand"),Me=class extends _{_parse(e){let{ctx:n}=this._processInputParams(e),a=n.data;return this._def.type._parse({data:a,path:n.path,parent:n})}unwrap(){return this._def.type}},Ve=class t extends _{_parse(e){let{status:n,ctx:a}=this._processInputParams(e);if(a.common.async)return(async()=>{let o=await this._def.in._parseAsync({data:a.data,path:a.path,parent:a});return o.status==="aborted"?k:o.status==="dirty"?(n.dirty(),ne(o.value)):this._def.out._parseAsync({data:o.value,path:a.path,parent:a})})();{let s=this._def.in._parseSync({data:a.data,path:a.path,parent:a});return s.status==="aborted"?k:s.status==="dirty"?(n.dirty(),{status:"dirty",value:s.value}):this._def.out._parseSync({data:s.value,path:a.path,parent:a})}}static create(e,n){return new t({in:e,out:n,typeName:w.ZodPipeline})}},xe=class extends _{_parse(e){let n=this._def.innerType._parse(e),a=s=>(Y(s)&&(s.value=Object.freeze(s.value)),s);return Se(n)?n.then(s=>a(s)):a(n)}unwrap(){return this._def.innerType}};xe.create=(t,e)=>new xe({innerType:t,typeName:w.ZodReadonly,...S(e)});function _t(t,e){let n=typeof t=="function"?t(e):typeof t=="string"?{message:t}:t;return typeof n=="string"?{message:n}:n}function Tt(t,e={},n){return t?ee.create().superRefine((a,s)=>{let o=t(a);if(o instanceof Promise)return o.then(i=>{if(!i){let c=_t(e,a),l=c.fatal??n??!0;s.addIssue({code:"custom",...c,fatal:l})}});if(!o){let i=_t(e,a),c=i.fatal??n??!0;s.addIssue({code:"custom",...i,fatal:c})}}):ee.create()}var Pn={object:z.lazycreate},w;(function(t){t.ZodString="ZodString",t.ZodNumber="ZodNumber",t.ZodNaN="ZodNaN",t.ZodBigInt="ZodBigInt",t.ZodBoolean="ZodBoolean",t.ZodDate="ZodDate",t.ZodSymbol="ZodSymbol",t.ZodUndefined="ZodUndefined",t.ZodNull="ZodNull",t.ZodAny="ZodAny",t.ZodUnknown="ZodUnknown",t.ZodNever="ZodNever",t.ZodVoid="ZodVoid",t.ZodArray="ZodArray",t.ZodObject="ZodObject",t.ZodUnion="ZodUnion",t.ZodDiscriminatedUnion="ZodDiscriminatedUnion",t.ZodIntersection="ZodIntersection",t.ZodTuple="ZodTuple",t.ZodRecord="ZodRecord",t.ZodMap="ZodMap",t.ZodSet="ZodSet",t.ZodFunction="ZodFunction",t.ZodLazy="ZodLazy",t.ZodLiteral="ZodLiteral",t.ZodEnum="ZodEnum",t.ZodEffects="ZodEffects",t.ZodNativeEnum="ZodNativeEnum",t.ZodOptional="ZodOptional",t.ZodNullable="ZodNullable",t.ZodDefault="ZodDefault",t.ZodCatch="ZodCatch",t.ZodPromise="ZodPromise",t.ZodBranded="ZodBranded",t.ZodPipeline="ZodPipeline",t.ZodReadonly="ZodReadonly"})(w||(w={}));var Cn=(t,e={message:`Input not instance of ${t.name}`})=>Tt(n=>n instanceof t,e),Rt=Q.create,Pt=ae.create,On=Te.create,Nn=se.create,Ct=oe.create,Mn=ie.create,Vn=je.create,Ln=ce.create,zn=le.create,qn=ee.create,$n=G.create,Un=Z.create,Zn=Ie.create,Dn=X.create,Fn=z.create,Bn=z.strictCreate,Wn=de.create,Jn=Xe.create,Hn=ue.create,Kn=B.create,Gn=Ye.create,Xn=Ee.create,Yn=Ae.create,Qn=Qe.create,ea=pe.create,ta=me.create,ra=fe.create,na=he.create,aa=te.create,sa=U.create,oa=q.create,ia=W.create,ca=U.createWithPreprocess,la=Ve.create,da=()=>Rt().optional(),ua=()=>Pt().optional(),pa=()=>Ct().optional(),ma={string:(t=>Q.create({...t,coerce:!0})),number:(t=>ae.create({...t,coerce:!0})),boolean:(t=>oe.create({...t,coerce:!0})),bigint:(t=>se.create({...t,coerce:!0})),date:(t=>ie.create({...t,coerce:!0}))};var fa=k;var re="uiep.io/v1",ve=r.literal(re),ha=r.enum(["Agent","ModelProfile","Tool","Workflow","Integration"]),T=r.string().regex(/^\d+\.\d+\.\d+$/,"versi\xF3n sem\xE1ntica MAJOR.MINOR.PATCH"),b=r.string().regex(/^[a-z0-9][a-z0-9-]{2,63}$/,"id: min\xFAsculas, d\xEDgitos y guiones (3-64 caracteres)"),et=r.string().regex(/^[a-z0-9-]{1,64}$/),E=r.object({id:b,name:r.string().min(1).max(120),version:T,description:r.string().max(2e3).optional(),tags:r.array(et).max(16).optional(),createdAt:r.string().datetime().optional()}),ut=r.object({id:b,permissions:r.array(r.string().min(1)).optional()});var Ot=r.enum(["none","working","episodic","semantic","procedural","shared","graph","hybrid"]),Nt=r.enum(["single-agent","supervised-team","workflow"]),Le=r.object({apiVersion:ve,kind:r.literal("Agent"),metadata:E,spec:r.object({identity:r.object({role:r.string().min(1).max(80),objective:r.string().min(1).max(2e3)}),model:r.object({profile:r.string().min(1).max(80)}),instructions:r.object({system:r.string().min(1).max(2e4)}),capabilities:r.array(r.string().min(1).max(64)).max(32).default([]),tools:r.array(ut).max(64).default([]),memory:r.object({enabled:r.boolean().default(!1),strategy:Ot.default("none")}).default({enabled:!1,strategy:"none"}),orchestration:r.object({mode:Nt.default("single-agent"),maxIterations:r.number().int().min(1).max(200).default(8),team:r.object({handoffs:r.array(r.object({agentSpecId:b,task:r.string().min(1).max(2e3),includeUserInput:r.boolean().default(!1)}).strict()).min(1).max(4),maxDelegations:r.number().int().min(1).max(4).default(2),maxDepth:r.literal(1).default(1),maxChildTurns:r.literal(1).default(1),childOutputTokens:r.number().int().min(16).max(1024).default(256),supervisorOutputTokens:r.number().int().min(16).max(1024).default(256),maxTotalOutputTokens:r.number().int().min(32).max(4096).default(1024),maxTotalInputChars:r.number().int().min(512).max(1e5).default(24e3),maxReportChars:r.number().int().min(128).max(16e3).default(4e3)}).strict().optional()}).default({mode:"single-agent",maxIterations:8}),security:r.object({approvalRequired:r.array(r.string().min(1)).default([])}).default({approvalRequired:[]}),evaluation:r.object({testSuite:r.string().max(120).optional()}).default({})}).default({identity:{role:"assistant",objective:"Assist the user"},model:{profile:"default"},instructions:{system:"You are a helpful assistant."}})});var Mt=r.enum(["ollama","openai","openrouter","nvidia","gemini","anthropic","azure-openai","google-vertex","groq","mistral","cloudflare-workers-ai","generic-openai-compatible"]),Vt=r.enum(["chat","completion","tools","vision","embedding"]),ze=r.object({apiVersion:ve,kind:r.literal("ModelProfile"),metadata:E,spec:r.object({provider:Mt,model:r.string().min(1).max(120),endpointEnv:r.string().regex(/^[A-Z][A-Z0-9_]{0,63}$/).optional(),capabilities:r.array(Vt).max(8).default([]),contextWindow:r.number().int().min(512).max(4e6).optional(),maxOutputTokens:r.number().int().min(16).max(2e5).optional(),costTier:r.enum(["free","low","medium","high"]).optional(),secretsRef:r.string().min(1).max(120).optional()})});var Lt=r.object({type:r.enum(["string","number","boolean"]),description:r.string().max(500).optional(),maxLength:r.number().int().min(1).max(1e5).optional(),min:r.number().optional(),max:r.number().optional(),enum:r.array(r.string().min(1).max(200)).min(1).max(32).optional()}),zt=r.object({type:r.literal("object"),properties:r.record(Lt),required:r.array(r.string()).max(32).default([])}).default({type:"object",properties:{},required:[]}),qt=r.enum(["clock","runtime-info","memory-write","http-call","mcp-call"]),qe=r.object({apiVersion:ve,kind:r.literal("Tool"),metadata:E,spec:r.object({description:r.string().min(1).max(2e3),inputSchema:zt,permissions:r.array(r.string().min(1).max(200)).max(16).default([]),execution:r.object({adapter:qt,config:r.record(r.string(),r.string()).optional()})})});var be=et,$t=r.enum(["contains","equals","not_empty","starts_with"]),ga=r.object({id:be,type:r.literal("agent"),agentSpecId:b,input:r.string().min(1).max(4e3),retries:r.number().int().min(0).max(3).default(0),timeoutMs:r.number().int().min(5e3).max(3e5).optional()}),ya=r.object({id:be,type:r.literal("condition"),input:r.string().min(1).max(4e3),check:r.object({op:$t,value:r.string().max(2e3).default(""),caseSensitive:r.boolean().default(!1)}),then:be,else:be}),xa=r.object({id:be,type:r.literal("parallel"),branches:r.array(be).min(1).max(8),join:r.literal("concat").default("concat")}),Ut=r.discriminatedUnion("type",[ga,ya,xa]),$e=r.object({apiVersion:r.literal("uiep.io/v1"),kind:r.literal("Workflow"),metadata:E,spec:r.object({start:be,nodes:r.array(Ut).min(1).max(32)})});function pt(t){let e=[],n=new Map;for(let i of t.spec.nodes)n.has(i.id)&&e.push(`nodo duplicado: ${i.id}`),n.set(i.id,i);n.has(t.spec.start)||e.push(`start apunta a un nodo inexistente: ${t.spec.start}`);for(let i of t.spec.nodes){if(i.type==="condition"){for(let c of[i.then,i.else])n.has(c)||e.push(`condition '${i.id}' apunta a nodo inexistente: ${c}`);(i.then===i.id||i.else===i.id)&&e.push(`condition '${i.id}' apunta a s\xED mismo`)}if(i.type==="parallel")for(let c of i.branches){let l=n.get(c);l?l.type!=="agent"&&e.push(`parallel '${i.id}': la rama '${c}' debe ser un nodo agent`):e.push(`parallel '${i.id}' apunta a nodo inexistente: ${c}`)}}let a=new Set,s=new Set,o=i=>{if(!i||s.has(i))return;if(a.has(i)){e.push(`ciclo detectado alcanzando el nodo: ${i}`);return}a.add(i);let c=n.get(i);if(c?.type==="condition")o(c.then),o(c.else);else{let l=t.spec.nodes.findIndex(h=>h.id===i),d=t.spec.nodes[l+1];d&&o(d.id)}a.delete(i),s.add(i)};return n.has(t.spec.start)&&o(t.spec.start),e.length===0?{ok:!0}:{ok:!1,errors:e}}var Zt=r.enum(["http-api","mcp-server"]),Dt=r.object({type:r.enum(["none","bearer","header"]).default("none"),secretEnv:r.string().min(1).max(200).optional(),headerName:r.string().min(1).max(100).optional()}),Ue=r.object({apiVersion:r.literal("uiep.io/v1"),kind:r.literal("Integration"),metadata:E,spec:r.object({type:Zt,baseUrl:r.string().url().max(500),auth:Dt.default({type:"none"}),healthPath:r.string().max(200).default("/health"),timeoutMs:r.number().int().min(1e3).max(6e4).default(15e3),headers:r.record(r.string(),r.string()).default({})})});function Ze(t){let e={};for(let n of t.issues){let a=n.path.length>0?n.path.join("."):"(ra\xEDz)";(e[a]??(e[a]=[])).push(n.message)}return e}function mt(t){let e=t?.kind;if(e==="Agent"){let n=Le.safeParse(t);return n.success?{ok:!0,kind:"Agent",spec:n.data}:{ok:!1,errors:Ze(n.error)}}if(e==="ModelProfile"){let n=ze.safeParse(t);return n.success?{ok:!0,kind:"ModelProfile",spec:n.data}:{ok:!1,errors:Ze(n.error)}}if(e==="Tool"){let n=qe.safeParse(t);return n.success?{ok:!0,kind:"Tool",spec:n.data}:{ok:!1,errors:Ze(n.error)}}if(e==="Workflow"){let n=$e.safeParse(t);if(!n.success)return{ok:!1,errors:Ze(n.error)};let a=pt(n.data);return a.ok?{ok:!0,kind:"Workflow",spec:n.data}:{ok:!1,errors:{structure:a.errors}}}if(e==="Integration"){let n=Ue.safeParse(t);return n.success?{ok:!0,kind:"Integration",spec:n.data}:{ok:!1,errors:Ze(n.error)}}return{ok:!1,errors:{kind:[`kind desconocido: ${String(e)} (esperados: Agent, ModelProfile, Tool, Workflow, Integration)`]}}}var De="uiep.io/ues/v1",tt=r.literal(De),rt=r.enum(["agent","multi-agent-system","workflow","framework","mcp-server","skill-pack","prompt-system","knowledge-base","rag-system","tool-collection","harness","evaluation","application","agentic-app","api-platform","saas","source-project","enterprise-architecture","infrastructure-stack","deployment-architecture"]),Fe=r.object({ref:r.string().min(1).max(64),required:r.boolean().default(!0),versionRange:r.string().max(32).optional()}),Re=r.object({generator:r.object({id:r.string().min(1).max(80),version:T.optional()}).optional(),model:r.object({provider:r.string().min(1).max(40),model:r.string().min(1).max(80)}).optional(),inputSpecVersion:r.string().max(40).optional(),generatedAt:r.string().datetime().optional(),inputHash:r.string().max(80).optional(),outputHash:r.string().max(80).optional(),validations:r.array(r.object({name:r.string().min(1).max(80),passed:r.boolean(),at:r.string().datetime().optional()})).max(64).optional(),evidence:r.array(r.object({type:r.string().min(1).max(40),ref:r.string().min(1).max(160)})).max(64).optional()}),Ft=r.object({id:b,kind:r.enum(["Agent","ModelProfile","Tool","Workflow","Integration","PromptSystem","SkillPack","McpServerManifest","ToolCollection","RagSystem","KnowledgeBase","MultiAgentSystem","EvaluationDataset","Harness","Framework","ApiPlatform","Application","AgenticApp","Saas","SourceProject"]),version:T.optional()}),Bt=r.object({ref:r.string().min(1).max(64),type:rt,version:T.default("1.0.0"),name:r.string().min(1).max(120).optional(),specRef:Ft.optional(),dependencies:r.array(Fe).max(32).default([]),configuration:r.record(r.string(),r.unknown()).optional(),provenance:Re.optional()}),Wt=r.enum(["draft","validated","generated","tested","ready","deployed","failed","archived"]),Jt=r.object({apiVersion:tt,kind:r.literal("Project"),metadata:E,description:r.string().max(2e3).optional(),artifacts:r.array(Bt).min(1,"un proyecto UES requiere al menos un artefacto").max(64),dependencies:r.array(Fe).max(32).default([]),configuration:r.record(r.string(),r.unknown()).optional(),generation:Re.optional(),evaluation:r.object({suite:r.string().max(80).optional(),criteria:r.array(r.string().max(160)).max(16).optional()}).optional(),security:r.object({isolation:r.enum(["none","container","sandbox"]).default("none"),notes:r.string().max(500).optional()}).optional(),lifecycle:r.object({state:Wt.default("draft"),note:r.string().max(500).optional()}).default({state:"draft"})}).superRefine((t,e)=>{let n=new Set,a=new Set;for(let s of t.artifacts)n.has(s.ref)&&e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`ref de artefacto duplicado: ${s.ref}`}),n.add(s.ref),a.add(s.ref);for(let s of t.artifacts)for(let o of s.dependencies)o.ref===s.ref?e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`el artefacto ${s.ref} depende de s\xED mismo`}):a.has(o.ref)||e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`dependencia interna inexistente: ${s.ref} \u2192 ${o.ref} (usa project.dependencies para referencias externas)`})});function ft(t){let e=Jt.safeParse(t);if(e.success)return{ok:!0,spec:e.data};let n={};for(let a of e.error.issues){let s=a.path.length>0?a.path.join("."):"(ra\xEDz)";(n[s]??(n[s]=[])).push(a.message)}return{ok:!1,errors:n}}var Ht=r.discriminatedUnion("kind",[Le,$e,qe,ze,Ue]),Kt=r.object({name:r.string().min(1).max(64),description:r.string().max(300).optional(),required:r.boolean().default(!1),default:r.unknown().optional()}),Gt=r.object({id:b,type:rt,version:T.default("1.0.0"),name:r.string().min(1).max(120).optional(),spec:Ht,dependencies:r.array(Fe).max(32).default([]),configuration:r.record(r.string(),r.unknown()).optional(),provenance:Re.optional()}),Xt=r.object({title:r.string().min(1).max(160),text:r.string().min(1).max(1e5),bindTo:r.array(b).max(16).default([])}),va=r.object({apiVersion:tt,kind:r.literal("Blueprint"),metadata:E,title:r.string().min(1).max(120),description:r.string().max(2e3).optional(),parameters:r.array(Kt).max(32).default([]),artifacts:r.array(Gt).min(1).max(32),knowledge:r.array(Xt).max(32).default([]),installOrder:r.array(b).max(32).optional(),compatibility:r.object({minRuntime:r.string().max(32).optional(),notes:r.string().max(300).optional()}).optional(),idempotency:r.object({knowledgeByTitle:r.boolean().default(!0)}).default({knowledgeByTitle:!0}),provenance:Re.optional()}).superRefine((t,e)=>{let n=new Set;for(let a of t.artifacts)n.has(a.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`id de artefacto duplicado: ${a.id}`}),n.add(a.id);for(let a of t.artifacts){a.id!==a.spec.metadata.id&&e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`el artefacto ${a.id} debe usar el mismo id que su spec embebido (${a.spec.metadata.id})`});for(let s of a.dependencies)s.ref===a.id?e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`el artefacto ${a.id} depende de s\xED mismo`}):n.has(s.ref)||e.addIssue({code:r.ZodIssueCode.custom,path:["artifacts"],message:`dependencia inexistente dentro del blueprint: ${a.id} \u2192 ${s.ref}`})}for(let a of t.knowledge)for(let s of a.bindTo)n.has(s)||e.addIssue({code:r.ZodIssueCode.custom,path:["knowledge"],message:`binding a artefacto inexistente: ${a.title} \u2192 ${s}`});if(t.installOrder)for(let a of t.installOrder)n.has(a)||e.addIssue({code:r.ZodIssueCode.custom,path:["installOrder"],message:`installOrder referencia un artefacto inexistente: ${a}`})});var M=r.literal("uiep.io/v1"),er=r.object({name:r.string().regex(/^[a-z][a-zA-Z0-9_]{0,31}$/),type:r.enum(["string","number","boolean"]),required:r.boolean().default(!0),default:r.unknown().optional()}),tr=r.object({id:b,name:r.string().min(1).max(120),description:r.string().max(300).optional(),template:r.string().min(1).max(2e4),variables:r.array(er).max(32).default([])}),rr=r.object({promptId:b,inputs:r.record(r.string().max(64),r.string().max(4e3)).default({})}),ba=r.union([r.string().max(8e3),r.number().finite(),r.boolean()]),at=r.array(r.string().min(1).max(500)).max(12),st=r.object({maxOutputChars:r.number().int().min(1).max(64e3).optional(),requiredIncludes:at.optional(),forbiddenIncludes:at.optional()}),ot=r.object({name:r.string().min(1).max(80),targetKind:r.enum(["prompt","composition"]),targetId:b,vars:r.record(r.string().regex(/^[a-z][a-zA-Z0-9_]{0,31}$/),ba).refine(t=>Object.keys(t).length<=32).default({}),expected:r.string().max(2e4).optional(),contains:at.optional(),excludes:at.optional(),expectError:r.enum(["unknown_target","missing_variable","unknown_variable","type_mismatch","missing_reference","output_limit","policy_required","policy_forbidden"]).optional()}).superRefine((t,e)=>{(t.expected!==void 0||!!t.contains?.length||!!t.excludes?.length)===(t.expectError!==void 0)&&e.addIssue({code:r.ZodIssueCode.custom,path:["expected"],message:"define comprobaciones de salida o expectError, no ambos ni ninguno"})}),nr=r.object({apiVersion:M,kind:r.literal("PromptSystem"),metadata:E,spec:r.object({prompts:r.array(tr).min(1).max(64),compositions:r.array(r.object({id:b,steps:r.array(rr).min(1).max(16)})).max(16).default([]),renderPolicy:st.optional(),fixtures:r.array(ot).max(50).optional()})}).superRefine((t,e)=>{let n=new Set;for(let i of t.spec.prompts){n.has(i.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","prompts"],message:`prompt duplicado: ${i.id}`}),n.add(i.id);let c=new Set;for(let l of i.variables)c.has(l.name)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","prompts"],message:i.id+": variable duplicada "+l.name}),c.add(l.name),l.default!==void 0&&(typeof l.default!==l.type||l.type==="number"&&!Number.isFinite(l.default))&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","prompts"],message:i.id+": default incompatible con tipo de "+l.name})}for(let i of t.spec.prompts){let c=new Set(i.variables.map(l=>l.name));for(let l of i.template.match(/\{\{([a-zA-Z0-9_]+)\}\}/g)??[]){let d=l.slice(2,-2);c.has(d)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","prompts"],message:`${i.id}: variable {{${d}}} usada pero no declarada`})}}let a=new Set;for(let i of t.spec.compositions){a.has(i.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","compositions"],message:"composici\xF3n duplicada: "+i.id}),a.add(i.id);for(let c of i.steps){if(Object.keys(c.inputs).length>32&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","compositions"],message:`${i.id}: demasiados inputs en un paso (m\xE1x 32)`}),!n.has(c.promptId)){e.addIssue({code:r.ZodIssueCode.custom,path:["spec","compositions"],message:`composici\xF3n ${i.id} referencia un prompt inexistente: ${c.promptId}`});continue}let l=t.spec.prompts.find(d=>d.id===c.promptId);for(let d of Object.keys(c.inputs))o(l,d)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","compositions"],message:`${i.id}: input '${d}' no es variable de ${c.promptId}`});for(let d of l.variables)c.inputs[d.name]!==void 0||d.default!==void 0||!d.required||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","compositions"],message:`${i.id}: falta la variable requerida '${d.name}' de ${c.promptId}`})}}let s=new Set;for(let i of t.spec.fixtures??[])s.has(i.name)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","fixtures"],message:"fixture duplicada: "+i.name}),s.add(i.name),!(i.targetKind==="prompt"?n:a).has(i.targetId)&&i.expectError!=="unknown_target"&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","fixtures"],message:"objetivo inexistente: "+i.targetId});function o(i,c){return i.variables.some(l=>l.name===c)}}),ht=r.object({name:r.string().max(64),type:r.enum(["string","number","boolean","object"])}),ar=r.object({apiVersion:M,kind:r.literal("SkillPack"),metadata:E,spec:r.object({skills:r.array(r.object({id:b,name:r.string().min(1).max(120),description:r.string().max(500),instructions:r.string().min(1).max(1e4),inputs:r.array(ht).max(16).default([]),outputs:r.array(ht).max(16).default([]),dependencies:r.array(b).max(8).default([])})).min(1).max(32),compatibility:r.object({notes:r.string().max(300).optional()}).optional()})}).superRefine((t,e)=>{let n=new Set;for(let a of t.spec.skills)n.has(a.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec"],message:`skill duplicada: ${a.id}`}),n.add(a.id);for(let a of t.spec.skills)for(let s of a.dependencies)s===a.id?e.addIssue({code:r.ZodIssueCode.custom,path:["spec"],message:`${a.id} depende de s\xED misma`}):n.has(s)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec"],message:`${a.id} depende de una skill inexistente: ${s}`})}),sr=r.object({apiVersion:M,kind:r.literal("McpServerManifest"),metadata:E,spec:r.object({serverId:b,transport:r.literal("http-json-rpc").default("http-json-rpc"),tools:r.array(r.object({name:r.string().regex(/^[a-z0-9_-]{1,64}$/),sourceToolId:b,description:r.string().max(200).optional(),exposed:r.boolean().default(!0)})).min(1).max(64),resources:r.array(r.object({uri:r.string().min(1).max(200),name:r.string().min(1).max(120),description:r.string().max(300).optional()})).max(32).default([]),prompts:r.array(r.object({name:r.string().regex(/^[a-z0-9_-]{1,64}$/),template:r.string().min(1).max(5e3)})).max(32).default([]),notes:r.string().max(300).optional()})}).superRefine((t,e)=>{let n=new Set;for(let a of t.spec.tools)n.has(a.name)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec"],message:`nombre de tool duplicado: ${a.name}`}),n.add(a.name)}),or=r.object({apiVersion:M,kind:r.literal("ToolCollection"),metadata:E,spec:r.object({tools:r.array(r.object({toolId:b,permissions:r.array(r.string().min(1).max(80)).max(16).default([]),policy:r.object({approvalRequired:r.boolean().default(!1),maxConcurrency:r.number().int().min(1).max(8).optional()}).optional()})).min(1).max(32),notes:r.string().max(300).optional()})}),gt=r.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{2,80}$/),ir=r.object({apiVersion:M,kind:r.literal("RagSystem"),metadata:E,spec:r.object({bindings:r.array(r.object({agentSpecId:b,sourceIds:r.array(gt).max(16).default([])})).max(32).default([]),retrieval:r.object({minScore:r.number().min(0).max(1).default(.7),topK:r.number().int().min(1).max(20).default(4)}),citations:r.object({format:r.string().max(40).default("[n]")}).default({format:"[n]"}),evaluation:r.object({thresholds:r.object({recall:r.number().min(0).max(1).optional(),precision:r.number().min(0).max(1).optional(),mrr:r.number().min(0).max(1).optional()})}).optional()})}),cr=r.object({apiVersion:M,kind:r.literal("KnowledgeBase"),metadata:E,spec:r.object({sources:r.array(r.object({sourceId:gt,title:r.string().min(1).max(160)})).max(64).default([]),bindings:r.array(r.object({agentSpecId:b,sourceIds:r.array(gt).max(16)})).max(32).default([]),notes:r.string().max(300).optional()})}),lr=r.object({apiVersion:M,kind:r.literal("MultiAgentSystem"),metadata:E,spec:r.object({coordinationWorkflowId:b,style:r.enum(["pipeline","orchestrator"]),members:r.array(r.object({agentSpecId:b,role:r.string().min(1).max(80),responsibilities:r.string().max(500).optional()})).min(1).max(12),sharedMemory:r.boolean().default(!1)})}),dr=r.object({apiVersion:M,kind:r.literal("EvaluationDataset"),metadata:E,spec:r.object({corpusFormat:r.literal("uiep-rag-corpus-v1").default("uiep-rag-corpus-v1"),cases:r.array(r.object({id:b,query:r.string().min(1).max(2e3),expected:r.string().min(1).max(2e3),refs:r.array(r.string().max(80)).max(8).default([])})).min(1).max(200),metrics:r.array(r.enum(["recall","precision","mrr"])).min(1).default(["recall","precision","mrr"]),thresholds:r.object({recall:r.number().min(0).max(1).optional(),precision:r.number().min(0).max(1).optional(),mrr:r.number().min(0).max(1).optional()}).default({})})}).superRefine((t,e)=>{let n=new Set;for(let a of t.spec.cases)n.has(a.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec"],message:`caso duplicado: ${a.id}`}),n.add(a.id)}),J=r.string().min(1).max(80).optional(),nt=r.string().max(256).regex(/^(?:\/(?:[^~/]|~[01])*)*$/,"JSON Pointer RFC 6901 inv\xE1lido"),ka=r.union([r.string().max(8e3),r.number().finite(),r.boolean(),r.null()]),ur=r.discriminatedUnion("kind",[r.object({kind:r.literal("text-equals"),value:r.string().max(8e3),label:J}),r.object({kind:r.literal("text-contains"),value:r.string().min(1).max(2e3),label:J}),r.object({kind:r.literal("text-excludes"),value:r.string().min(1).max(2e3),label:J}),r.object({kind:r.literal("max-chars"),value:r.number().int().min(0).max(64e3),label:J}),r.object({kind:r.literal("min-chars"),value:r.number().int().min(0).max(64e3),label:J}),r.object({kind:r.literal("json-valid"),label:J}),r.object({kind:r.literal("json-exists"),pointer:nt,label:J}),r.object({kind:r.literal("json-absent"),pointer:nt,label:J}),r.object({kind:r.literal("json-type"),pointer:nt,value:r.enum(["object","array","string","number","boolean","null"]),label:J}),r.object({kind:r.literal("json-equals"),pointer:nt,value:ka,label:J})]),pr=r.object({version:r.literal("uiep-output-checks-v1").default("uiep-output-checks-v1"),cases:r.array(r.object({id:b,label:r.string().min(1).max(120).optional(),checks:r.array(ur).min(1).max(32)})).min(1).max(100)}).superRefine((t,e)=>{let n=new Set;for(let a of t.cases)n.has(a.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["cases"],message:"caso offline duplicado: "+a.id}),n.add(a.id)}),mr=r.object({apiVersion:M,kind:r.literal("Harness"),metadata:E,spec:r.object({targetRefs:r.array(b).max(16).default([]),allowedTools:r.array(b).max(16).default([]),limits:r.object({maxIterations:r.number().int().min(1).max(50).optional(),timeoutMs:r.number().int().min(1e3).max(3e5).optional(),maxConcurrency:r.number().int().min(1).max(8).optional()}).default({}),fixtures:r.array(r.object({name:r.string().min(1).max(80),input:r.string().max(2e3),expected:r.string().max(2e3).optional()})).max(100).default([]),testCases:r.array(r.object({id:b,datasetRef:b.optional()})).max(64).default([]),offlineChecks:pr.optional()})}),Yt=r.object({name:r.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/),type:r.enum(["string","number","boolean","object","array"]),required:r.boolean().default(!0),constraints:r.array(r.object({kind:r.enum(["min","max","pattern","enum","maxLength"]),value:r.union([r.string().max(200),r.number()])})).max(8).default([]),description:r.string().max(200).optional()}),fr=r.object({apiVersion:M,kind:r.literal("ApiPlatform"),metadata:E,spec:r.object({title:r.string().min(1).max(120),description:r.string().max(500).optional(),auth:r.object({type:r.enum(["console-session","bearer","none"]).default("console-session"),csrfHeader:r.string().max(60).optional()}).default({type:"console-session"}),endpoints:r.array(r.object({id:b,method:r.enum(["GET","POST","PUT","PATCH","DELETE"]),path:r.string().min(1).max(200),summary:r.string().min(1).max(200),request:r.array(Yt).max(16).default([]),response:r.array(Yt).max(16).default([]),errors:r.array(r.object({status:r.number().int().min(400).max(599),code:r.string().min(1).max(60),when:r.string().max(160)})).max(6).default([]),rateLimit:r.object({max:r.number().int().min(1).max(1e4),windowMs:r.number().int().min(1e3).max(36e5)}).optional(),agentBinding:b.optional()})).min(1).max(32)})}).superRefine((t,e)=>{let n=new Set,a=new Set;t.spec.endpoints.forEach((s,o)=>{s.path.startsWith("/")||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","endpoints",o,"path"],message:`${s.id}: la ruta debe empezar por '/'`}),n.has(s.id)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","endpoints",o,"id"],message:`id de endpoint duplicado: ${s.id}`}),n.add(s.id);let i=`${s.method} ${s.path}`;a.has(i)&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","endpoints",o,"path"],message:`m\xE9todo+ruta duplicados: ${i}`}),a.add(i)})}),wa=r.object({ref:r.string().min(1).max(64),kind:r.enum(["api-platform","frontend","backend","config","library","agent-runtime"]),description:r.string().max(200).optional(),componentRef:r.object({kind:r.string().min(1).max(40),id:b,version:T.optional()}).optional(),dependencies:r.array(r.string().min(1).max(64)).max(16).default([])}),hr=r.object({apiVersion:M,kind:r.literal("Application"),metadata:E,spec:r.object({entryModule:r.string().min(1).max(64),modules:r.array(wa).min(1).max(24),config:r.object({envVarNames:r.array(r.string().regex(/^[A-Z][A-Z0-9_]{1,63}$/)).max(24).default([]),runtime:r.enum(["uiep-backend","static-www"]).default("uiep-backend")})})}).superRefine((t,e)=>{let n=new Set(t.spec.modules.map(a=>a.ref));n.size!==t.spec.modules.length&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","modules"],message:"refs de m\xF3dulo duplicadas"}),n.has(t.spec.entryModule)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","entryModule"],message:`entryModule '${t.spec.entryModule}' no declara ning\xFAn m\xF3dulo`}),t.spec.modules.forEach((a,s)=>{for(let o of a.dependencies)n.has(o)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","modules",s,"dependencies"],message:`'${a.ref}' depende de '${o}' inexistente`}),o===a.ref&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","modules",s,"dependencies"],message:`'${a.ref}' depende de s\xED mismo`})})}),gr=r.object({apiVersion:M,kind:r.literal("AgenticApp"),metadata:E,spec:r.object({description:r.string().max(500).optional(),agents:r.array(r.object({agentSpecId:b,role:r.string().min(1).max(80)})).min(1).max(12),workflows:r.array(b).max(8).default([]),tools:r.array(b).max(16).default([]),knowledge:r.array(r.object({sourceId:b,purpose:r.string().max(160).optional()})).max(8).default([]),surfaces:r.array(r.object({type:r.enum(["console","http","mcp","workflow-engine"]),note:r.string().max(160).optional()})).min(1).max(6),guardrails:r.object({maxIterations:r.number().int().min(1).max(16).optional(),approvalRequired:r.array(r.string().max(60)).max(8).default([]),notes:r.string().max(300).optional()}).default({})})}),Sa=r.object({ref:r.string().min(1).max(64),kind:r.enum(["api-platform","application","auth","billing-config","config","library","agent-runtime"]),description:r.string().max(200).optional(),componentRef:r.object({kind:r.string().min(1).max(40),id:b,version:T.optional()}).optional(),dependencies:r.array(r.string().min(1).max(64)).max(16).default([])}),yr=r.object({apiVersion:M,kind:r.literal("Saas"),metadata:E,spec:r.object({description:r.string().max(500).optional(),entryModule:r.string().min(1).max(64),modules:r.array(Sa).min(1).max(24),tenancy:r.object({model:r.enum(["single-tenant-prep","multi-tenant-ready"]).default("multi-tenant-ready"),isolation:r.enum(["logical"]).default("logical"),identity:r.enum(["console-session","external"]).default("console-session"),roles:r.array(r.object({name:r.string().min(1).max(40),permissions:r.array(r.string().min(1).max(80)).max(16).default([])})).min(1).max(8)}).default({model:"multi-tenant-ready",isolation:"logical",identity:"console-session",roles:[{name:"admin",permissions:[]}]}),config:r.object({envVarNames:r.array(r.string().regex(/^[A-Z][A-Z0-9_]{1,63}$/)).max(24).default([])})})}).superRefine((t,e)=>{let n=new Set(t.spec.modules.map(a=>a.ref));n.size!==t.spec.modules.length&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","modules"],message:"refs de m\xF3dulo duplicadas"}),n.has(t.spec.entryModule)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","entryModule"],message:`entryModule '${t.spec.entryModule}' no declara ning\xFAn m\xF3dulo`}),t.spec.modules.forEach((a,s)=>{for(let o of a.dependencies)n.has(o)||e.addIssue({code:r.ZodIssueCode.custom,path:["spec","modules",s,"dependencies"],message:`'${a.ref}' depende de '${o}' inexistente`})})}),xr=r.object({apiVersion:M,kind:r.literal("SourceProject"),metadata:E,spec:r.object({from:r.object({kind:r.enum(["ApiPlatform","Application"]),id:b,version:T}),runtime:r.enum(["node-express","node-http","browser-extension-mv3"]),files:r.record(r.string().max(200),r.string().max(6e4)),build:r.object({steps:r.array(r.string().max(120)).max(8),note:r.string().max(300).optional()}),contentHash:r.string().min(16).max(64)})}).superRefine((t,e)=>{t.spec.runtime==="browser-extension-mv3"!=(t.spec.from.kind==="Application")&&e.addIssue({code:r.ZodIssueCode.custom,path:["spec","from"],message:"Runtime y artefacto fuente incompatibles"})}),vr=r.object({apiVersion:M,kind:r.literal("Framework"),metadata:E,spec:r.object({description:r.string().max(300).optional(),conventions:r.object({description:r.string().max(500).optional(),config:r.record(r.string().max(64),r.unknown()).optional()}).optional(),components:r.array(r.object({type:r.string().min(1).max(40),ref:r.object({id:b,kind:r.string().min(1).max(40),version:T.optional()}),registeredVersion:T.optional(),use:r.string().max(120).optional()})).min(1).max(16),extensionPoints:r.array(r.object({name:r.string().min(1).max(60),description:r.string().min(1).max(200)})).max(8).default([]),modules:r.array(r.object({id:b,description:r.string().max(200).optional(),components:r.array(r.object({type:r.string().min(1).max(40),ref:r.object({id:b,kind:r.string().min(1).max(40),version:T.optional()}),registeredVersion:T.optional(),use:r.string().max(120).optional()})).min(1).max(16),dependencies:r.array(b).max(8).default([])})).max(12).default([])})}),_a=r.union([nr,ar,sr,or,ir,cr,lr,dr,mr,vr,fr,hr,gr,yr,xr]),Qt={PromptSystem:nr,SkillPack:ar,McpServerManifest:sr,ToolCollection:or,RagSystem:ir,KnowledgeBase:cr,MultiAgentSystem:lr,EvaluationDataset:dr,Harness:mr,Framework:vr,ApiPlatform:fr,Application:hr,AgenticApp:gr,Saas:yr,SourceProject:xr};function R(t){let e=t?.kind;if(typeof e!="string"||!Qt[e])return{ok:!1,errors:{kind:[`kind de artefacto de ingenier\xEDa desconocido: ${String(e)}`]}};let n=Qt[e].safeParse(t);if(n.success)return{ok:!0,spec:n.data};let a={};for(let s of n.error.issues){let o=s.path.length>0?s.path.join("."):"(ra\xEDz)";(a[o]??(a[o]=[])).push(s.message)}return{ok:!1,errors:a}}function ja(t){return t.replace(/-+/g,"-").replace(/^-+|-+$/g,"").slice(0,64).replace(/-+$/g,"")}function Pe(t){return JSON.stringify(t.replace(/[\uD800-\uDFFF]/gu,"\uFFFD")).replace(/[\u007F-\u009F\u2028\u2029]/g,e=>"\\u"+e.charCodeAt(0).toString(16).padStart(4,"0"))}function br(t){let e=R(t);if(!e.ok||e.spec.kind!=="SkillPack")throw new Error("invalid SkillPack for Agent Skills export");let n=e.spec,a=new Map,s=new Set;for(let c of n.spec.skills){let l=ja(c.id),d=l,h=2;for(;s.has(d);){let v="-"+h++;d=l.slice(0,64-v.length).replace(/-+$/g,"")+v}a.set(c.id,d),s.add(d)}let o="skills/"+n.metadata.id+"@"+n.metadata.version,i=[];for(let c of n.spec.skills){let l=a.get(c.id),d=c.instructions.trim();if(!d)throw new Error("Skill "+c.id+" has no usable instructions");let h=c.description.trim()||Array.from(d).slice(0,1024).join(""),v=["---","name: "+Pe(l),"description: "+Pe(h)],x=n.spec.compatibility?.notes?.trim();x&&v.push("compatibility: "+Pe(x)),v.push("metadata:","  uiep-pack: "+Pe(n.metadata.id),"  uiep-version: "+Pe(n.metadata.version),"  uiep-skill-id: "+Pe(c.id),"---","");let I={id:c.id,name:l,inputs:c.inputs,outputs:c.outputs,dependencies:c.dependencies.map(p=>({id:p,skillName:a.get(p)}))};i.push({path:o+"/"+l+"/SKILL.md",content:v.join(`
`)+`
`+d+`

## UIEP contract

See [the input/output and dependency contract](references/contract.json).
`},{path:o+"/"+l+"/references/contract.json",content:JSON.stringify(I,null,2)+`
`})}return i}var kr=String.raw`import { readFileSync, openSync, readSync, fstatSync, closeSync, constants } from 'node:fs';
const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
const prompts = new Map(manifest.spec.prompts.map(p => [p.id, p]));
const compositions = new Map(manifest.spec.compositions.map(c => [c.id, c]));
const policy = manifest.spec.renderPolicy ?? {};
const hardLimit = 64000, varLimit = 8000, maxInputBytes = 65536;
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const primitive = x => ['string', 'number', 'boolean'].includes(typeof x) &&
  (typeof x !== 'number' || Number.isFinite(x)) && (typeof x !== 'string' || x.length <= varLimit);
const pattern = /\{\{([a-zA-Z0-9_]+)\}\}/g;
class RenderError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const fail = (code, message) => { throw new RenderError(code, message); };
function parseVars(value) {
  if (!record(value) || Object.keys(value).length > 32) fail('invalid_input', 'vars must be an object with at most 32 primitive values');
  for (const [key, val] of Object.entries(value)) {
    if (!/^[a-z][a-zA-Z0-9_]{0,31}$/.test(key) || !primitive(val)) fail('invalid_input', 'invalid variable: ' + key);
  }
  return value;
}
function interpolate(template, resolve) {
  let total = 0;
  const output = template.replace(pattern, (_, name) => {
    const text = String(resolve(name));
    total += text.length;
    if (total > hardLimit) fail('output_limit', 'interpolation limit exceeded');
    return text;
  });
  if (output.length > hardLimit) fail('output_limit', 'interpolation limit exceeded');
  return output;
}
function direct(promptId, supplied, allowLongPrev = false) {
  const prompt = prompts.get(promptId);
  if (!prompt) fail('unknown_target', 'unknown prompt: ' + promptId);
  const vars = prompt.variables;
  const values = Object.create(null);
  const names = new Set(vars.map(v => v.name));
  if (names.size !== vars.length) fail('invalid_input', 'duplicate prompt variable');
  for (const key of Object.keys(supplied)) if (!names.has(key)) fail('unknown_variable', 'unknown variable: ' + key);
  for (const variable of vars) {
    const name = variable.name;
    const value = own(supplied, name) ? supplied[name] : variable.default;
    if (value === undefined) {
      if (variable.required) fail('missing_variable', 'required variable: ' + name);
      values[name] = '';
      continue;
    }
    const limit = allowLongPrev ? hardLimit : varLimit;
    if (typeof value !== variable.type || (typeof value === 'string' && value.length > limit) ||
      (typeof value === 'number' && !Number.isFinite(value))) fail('type_mismatch', 'type/limit mismatch: ' + name);
    values[name] = value;
  }
  return interpolate(prompt.template, name => {
    if (!own(values, name)) fail('unknown_variable', 'undeclared template variable: ' + name);
    return values[name];
  });
}
function applyPolicy(text) {
  if (text.length > (policy.maxOutputChars ?? hardLimit)) fail('output_limit', 'rendered text exceeds the policy maximum');
  for (let i = 0; i < (policy.requiredIncludes ?? []).length; i++) {
    if (!text.includes(policy.requiredIncludes[i])) fail('policy_required', 'required literal absent at index ' + i);
  }
  for (let i = 0; i < (policy.forbiddenIncludes ?? []).length; i++) {
    if (text.includes(policy.forbiddenIncludes[i])) fail('policy_forbidden', 'forbidden literal present at index ' + i);
  }
  return text;
}
function castLiteral(text, variable) {
  if (variable.type === 'string') return text;
  if (variable.type === 'boolean' && (text === 'true' || text === 'false')) return text === 'true';
  if (variable.type === 'number' && /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text) && Number.isFinite(Number(text))) return Number(text);
  fail('type_mismatch', 'composition literal type mismatch: ' + variable.name);
}
function compose(id, context) {
  const composition = compositions.get(id);
  if (!composition) fail('unknown_target', 'unknown composition: ' + id);
  if (own(context, 'prev')) fail('unknown_variable', 'prev is generated by prior steps, not an external variable');
  const used = new Set();
  for (const step of composition.steps) {
    for (const expression of Object.values(step.inputs)) {
      for (const literal of expression.matchAll(pattern)) if (literal[1] !== 'prev') used.add(literal[1]);
    }
  }
  for (const key of Object.keys(context)) if (!used.has(key)) fail('unknown_variable', 'unused composition variable: ' + key);
  const steps = [];
  let previous;
  for (const step of composition.steps) {
    const prompt = prompts.get(step.promptId);
    if (!prompt) fail('unknown_target', 'unknown step prompt: ' + step.promptId);
    const supplied = Object.create(null);
    const resolve = name => {
      if (name === 'prev') {
        if (previous === undefined) fail('missing_reference', 'prev requires a prior rendered step');
        return previous;
      }
      if (!own(context, name)) fail('missing_reference', 'missing composition reference: ' + name);
      return context[name];
    };
    for (const [name, expression] of Object.entries(step.inputs)) {
      const variable = prompt.variables.find(v => v.name === name);
      if (!variable) fail('unknown_variable', 'unknown step input: ' + name);
      const exact = expression.match(/^\{\{([a-zA-Z0-9_]+)\}\}$/);
      // An exact reference preserves its primitive type; other expressions
      // interpolate text once and cast explicitly according to the target.
      supplied[name] = exact ? resolve(exact[1]) : castLiteral(interpolate(expression, resolve), variable);
    }
    previous = direct(step.promptId, supplied, true);
    // Aggregate bound stops repeating a large prev in many steps.
    if (steps.reduce((n, item) => n + item.length, 0) + previous.length > hardLimit)
      fail('output_limit', 'composition total exceeds hard limit');
    steps.push({ promptId: step.promptId, length: previous.length });
  }
  return { text: applyPolicy(previous ?? ''), steps };
}
function render(kind, id, context) {
  const vars = parseVars(context);
  if (kind === 'composition') return compose(id, vars);
  return { text: applyPolicy(direct(id, vars)), steps: [] };
}
function runFixtures() {
  const cases = (manifest.spec.fixtures ?? []).map(fixture => {
    const checks = [];
    let actualError;
    try {
      const rendered = render(fixture.targetKind, fixture.targetId, fixture.vars ?? {});
      if (fixture.expectError !== undefined) checks.push({ name: 'expected-error', passed: false });
      if (fixture.expected !== undefined) checks.push({ name: 'exact-output', passed: rendered.text === fixture.expected });
      for (const [i, literal] of (fixture.contains ?? []).entries()) checks.push({ name: 'contains-' + i, passed: rendered.text.includes(literal) });
      for (const [i, literal] of (fixture.excludes ?? []).entries()) checks.push({ name: 'excludes-' + i, passed: !rendered.text.includes(literal) });
    } catch (error) {
      actualError = error instanceof RenderError ? error.code : 'internal_error';
      checks.push({ name: 'expected-error', passed: fixture.expectError === actualError });
    }
    // A report intentionally contains no fixture variable values or rendered text.
    return { name: fixture.name, targetKind: fixture.targetKind, targetId: fixture.targetId,
      passed: checks.length > 0 && checks.every(check => check.passed), checks, ...(actualError ? { error: actualError } : {}) };
  });
  const passed = cases.filter(c => c.passed).length;
  return { mode: 'literal-render-fixtures', ok: cases.length > 0 && passed === cases.length,
    total: cases.length, passed, failed: cases.length - passed, cases };
}
function loadVars(file) {
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.size > maxInputBytes) fail('invalid_input', 'vars file must be a regular file <=64 KiB');
    const buf = Buffer.alloc(maxInputBytes + 1);
    let offset = 0;
    while (offset < buf.length) {
      const n = readSync(fd, buf, offset, buf.length - offset, offset);
      if (!n) break;
      offset += n;
    }
    if (offset > maxInputBytes) fail('invalid_input', 'vars file too large');
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buf.subarray(0, offset)));
  } finally { closeSync(fd); }
}
function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'test' && !args.length) {
    const result = runFixtures();
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (command === '--help') {
    process.stdout.write('node prompt.mjs render|compose --id <id> [--vars <JSON> | --vars-file <local.json>]\nnode prompt.mjs test\n');
    return;
  }
  if (!['render', 'compose'].includes(command)) fail('invalid_input', 'expected render, compose or test');
  const flags = new Map();
  for (let i = 0; i < args.length; i++) {
    const flag = args[i], value = args[++i];
    if (!['--id', '--vars', '--vars-file'].includes(flag) || value === undefined || flags.has(flag)) fail('invalid_input', 'invalid CLI option');
    flags.set(flag, value);
  }
  if (!flags.has('--id') || (flags.has('--vars') && flags.has('--vars-file'))) fail('invalid_input', 'provide --id and at most one vars option');
  const inline = flags.get('--vars');
  if (inline && Buffer.byteLength(inline) > maxInputBytes) fail('invalid_input', 'vars JSON too large');
  const context = flags.has('--vars-file') ? loadVars(flags.get('--vars-file')) : inline ? JSON.parse(inline) : {};
  const result = render(command === 'render' ? 'prompt' : 'composition', flags.get('--id'), context);
  process.stdout.write(JSON.stringify({ mode: 'deterministic-render', ...result }, null, 2) + '\n');
}
try { main(); } catch (error) {
  const code = error instanceof RenderError ? error.code : 'invalid_input';
  // Do not echo variable contents or JSON parser excerpts on failure.
  process.stderr.write(JSON.stringify({ error: code }) + '\n');
  process.exitCode = 2;
}
`;function wr(t){let e=R(t);if(!e.ok||e.spec.kind!=="PromptSystem")throw new Error("Invalid PromptSystem export");let n=e.spec,a="prompts/"+n.metadata.id+"@"+n.metadata.version,s=["# Portable Prompt System \xB7 deterministic rendering & fixtures","","Node.js >=20, no dependencies, network, credentials or model calls.","","node prompt.mjs render --id <prompt-id> --vars-file variables.json","node prompt.mjs compose --id <composition-id> --vars-file variables.json","node prompt.mjs test","","Direct prompt variables are typed string/number/boolean; defaults must match type.","Missing optional variables render as empty text. Required/unknown variables fail closed.","Composition step inputs are literals or {{name}} references to external vars. Exact","references preserve primitive type; numeric/boolean literals are parsed explicitly.","{{prev}} is the previous step\u2019s **rendered text**, never a model-generated response.","Interpolation is single-pass: substituted variable contents are never reinterpreted.","","Optional renderPolicy checks final text length and exact required/forbidden literal","substring lists. These are deterministic contract checks, NOT a security filter,","semantic evaluation, prompt-injection detector or guarantee of model behaviour.","A 64,000-character hard budget also bounds composite rendering.","","Fixtures are embedded in manifest.json; test produces per-case checks, total,","passed/failed and a nonzero exit code when any case fails or none are defined.","Fixtures can check exact output, contains/excludes, or an expected error code.","The test report does not include variable values, expected text, or rendered text.","Rendering itself outputs the resulting private text; review before sharing.","Do not put API keys or personal data in fixtures. Files are explicit local input.","","This package does not call an LLM, execute agents, or replace UIEP native Harness.","It supports offline prompt/meta-prompt text construction, not cognitive reasoning.",""].join(`
`);return[{path:a+"/manifest.json",content:JSON.stringify(n,null,2)+`
`},{path:a+"/prompt.mjs",content:kr},{path:a+"/README.md",content:s}]}var Ia=(t,e=!1)=>({workflow:"Agent","multi-agent-system":"Agent","tool-collection":"Tool","rag-system":"Agent","mcp-server":"Tool",harness:"Agent",framework:"Agent",application:"ApiPlatform","agentic-app":"Agent",saas:"Application","source-project":e?"Application":"ApiPlatform"})[t]??null;function Sr(t,e,n=!1){let a=Ia(t,n);if(a&&(!e||e.kind!==a))return null;let s=e,o=()=>({kind:s.kind,id:s.id});switch(t){case"agent":return{name:"Asistente de revisi\xF3n",role:"asistente",objective:"Revisar texto y proponer mejoras",system:"Lee el texto, identifica errores y sugiere mejoras sin modificar el original.",memory:{enabled:!1,strategy:"none"}};case"workflow":return{name:"Flujo de revisi\xF3n",steps:[{agent:s.id}]};case"multi-agent-system":return{name:"Equipo de revisi\xF3n",members:[{agent:s.id,role:"revisor"},{agent:{generate:{name:"Verificador de texto",role:"verificador",objective:"Comprobar que la revisi\xF3n conserva el significado",system:"Compara la revisi\xF3n con la entrada y se\xF1ala cambios que alteran el significado."}},role:"verificador"}]};case"prompt-system":return{name:"Prompts del Control Center",prompts:[{name:"Saludo",template:"Hola {{quien}}.",variables:[{name:"quien",type:"string"}]}],renderPolicy:{maxOutputChars:200},fixtures:[{name:"Saludo exacto",targetKind:"prompt",targetId:"saludo",vars:{quien:"Ana"},expected:"Hola Ana."}]};case"tool-collection":return{name:"Colecci\xF3n de herramientas",tools:[{toolId:s.id,policy:{approvalRequired:!0,maxConcurrency:1}}]};case"knowledge-base":return{name:"Gu\xEDa de revisi\xF3n",sources:[{title:"Revisi\xF3n de texto",text:"Identifica errores y explica las correcciones. Conserva el significado original."}]};case"rag-system":return{name:"RAG del Control Center",agents:[s.id],topK:4};case"mcp-server":return{serverId:"tools-mcp",name:"Herramienta MCP",tools:[s.id]};case"skill-pack":return{name:"Pack de revisi\xF3n de texto",skills:[{id:"revision-texto",description:"Revisa textos y se\xF1ala errores.",instructions:"Lee el texto, identifica errores y propone correcciones sin modificar el original.",inputs:[{name:"texto",type:"string"}],outputs:[{name:"revision",type:"object"}]}]};case"evaluation":return{name:"Dataset de revisi\xF3n",cases:[{query:"\xBFQu\xE9 es una revisi\xF3n?",expected:"Identificar errores y proponer mejoras."}]};case"harness":return{name:"Harness de resultados capturados",targets:[s.id],offlineChecks:{version:"uiep-output-checks-v1",cases:[{id:"salida-json",checks:[{kind:"json-valid"},{kind:"json-type",pointer:"/ok",value:"boolean"},{kind:"json-absent",pointer:"/secret"}]}]}};case"framework":return{name:"Framework del Control Center",components:[{type:"agent",ref:o()}],modules:[]};case"api-platform":return{name:"API del Control Center",endpoints:[{id:"ping",method:"GET",path:"/api/ping",summary:"salud del contrato"}]};case"application":return{name:"App del Control Center",entryModule:"api",modules:[{ref:"api",kind:"api-platform",componentRef:o()}]};case"agentic-app":return{name:"App ag\xE9ntica del Control Center",agents:[{agent:s.id,role:"n\xFAcleo"}],surfaces:[{type:"console"}]};case"saas":return{name:"SaaS del Control Center",entryModule:"app",modules:[{ref:"app",kind:"application",componentRef:o()}],roles:[{name:"admin",permissions:[]}]};case"source-project":return n?{target:"browser-extension",applicationId:s.id,applicationVersion:s.version,version:"1.0.0"}:{apiId:s.id,apiVersion:s.version,version:"1.0.0"};default:return null}}var yt=class{constructor(){kt(this,"n",0)}change(){this.n+=1}snapshot(){return this.n}matches(e){return this.n===e}};function Be(t){let e=new Map(t.map(i=>[i.ref,i])),n=new Map,a=new Map;for(let i of t){n.set(i.ref,n.get(i.ref)??0);for(let c of i.dependencies)e.has(c.ref)&&(a.set(c.ref,[...a.get(c.ref)??[],i.ref]),n.set(i.ref,(n.get(i.ref)??0)+1))}let s=t.map(i=>i.ref).filter(i=>(n.get(i)??0)===0).sort(),o=[];for(;s.length>0;){let i=s.shift();o.push(i);for(let c of a.get(i)??[]){let l=(n.get(c)??0)-1;n.set(c,l),l===0&&s.push(c)}}return o.length!==t.length?{ok:!1,cycle:t.map(c=>c.ref).filter(c=>!o.includes(c))}:{ok:!0,order:o}}var Je=["enterprise-architecture","infrastructure-stack","deployment-architecture"],Ce=r.string().regex(/^[a-z][a-z0-9-]{0,61}[a-z0-9]$|^[a-z]$/).max(63),xt={id:b,name:r.string().min(1).max(120),version:T},Ea=r.enum(["read","write","approve","deploy","admin"]),Aa=r.string().max(200).regex(/^[a-z0-9]+(?:[._-][a-z0-9]+)*(?:\/[a-z0-9]+(?:[._-][a-z0-9]+)*)*(?::[A-Za-z0-9][A-Za-z0-9._-]{0,63}|@sha256:[a-f0-9]{64})$/).refine(t=>!t.endsWith(":latest"),"No se admite imagen latest sin versi\xF3n."),_r={name:Ce,image:Aa,uid:r.number().int().min(1e3).max(65534),memoryMiB:r.number().int().min(16).max(2048),cpuMilli:r.number().int().min(10).max(2e3)},Ta=r.object({...xt,resources:r.array(Ce).min(1).max(24),roles:r.array(r.object({name:Ce,grants:r.array(r.object({resource:Ce,actions:r.array(Ea).min(1).max(5),approvalRequired:r.boolean()}).strict()).max(24)}).strict()).min(1).max(16)}).strict(),Ra=r.object({...xt,services:r.array(r.object({..._r,dependsOn:r.array(Ce).max(12)}).strict()).min(1).max(12)}).strict(),Pa=r.object({...xt,namespace:Ce,workloads:r.array(r.object({..._r,replicas:r.number().int().min(0).max(5)}).strict()).min(1).max(12)}).strict(),Ca={"enterprise-architecture":Ta,"infrastructure-stack":Ra,"deployment-architecture":Pa},We=t=>JSON.stringify(t,null,2)+`
`,ke=t=>new Set(t).size===t.length;function jr(t){let e={id:"public-"+t,name:{"enterprise-architecture":"Pol\xEDtica de acceso empresarial","infrastructure-stack":"Stack interno m\xEDnimo","deployment-architecture":"Plan de despliegue Kubernetes"}[t],version:"1.0.0"},n={name:"worker",image:"registry.k8s.io/pause:3.10",uid:65534,memoryMiB:64,cpuMilli:100};return t==="enterprise-architecture"?{...e,resources:["documents","deployment"],roles:[{name:"reader",grants:[{resource:"documents",actions:["read"],approvalRequired:!1}]},{name:"operator",grants:[{resource:"deployment",actions:["deploy"],approvalRequired:!0}]}]}:t==="infrastructure-stack"?{...e,services:[{...n,dependsOn:[]}]}:t==="deployment-architecture"?{...e,namespace:"uiep-example",workloads:[{...n,replicas:1}]}:null}function Oa(t){var n;let e={};for(let a of t.issues)(e[n=a.path.join(".")||"input"]??(e[n]=[])).push(a.message);return e}function D(t,e){if(!t)throw Error(e)}var Na=["https://docs.docker.com/reference/compose-file/services/","https://kubernetes.io/docs/reference/kubernetes-api/apps/deployment-v1/","https://kubernetes.io/docs/reference/kubernetes-api/core/pod-v1/"];function Ir(t,e){let n=Ca[t];if(!n)return{ok:!1,errors:{type:["Tipo de arquitectura desconocido."]}};let a=n.safeParse(e);if(!a.success)return{ok:!1,errors:Oa(a.error)};let s=a.data;try{let o,i=[],c=[];if(t==="enterprise-architecture"){D(ke(s.resources)&&ke(s.roles.map(v=>v.name)),"Recursos o roles duplicados.");for(let v of s.roles){D(ke(v.grants.map(x=>x.resource)),"Recurso duplicado dentro del rol "+v.name);for(let x of v.grants)D(s.resources.includes(x.resource),"Recurso no declarado: "+x.resource),D(ke(x.actions),"Acciones duplicadas."),x.actions.some(I=>I==="admin"||I==="deploy"||I==="approve")&&D(x.approvalRequired,"Las acciones sensibles requieren confirmaci\xF3n expl\xEDcita.")}o={profile:"uiep-public-enterprise-policy-v1",defaultDecision:"deny",resources:s.resources,roles:s.roles},c=[{ref:"access-policy",type:t,version:s.version,configuration:o}],i.push({path:"architecture/access-policy.json",content:We(o)});let h=["role,resource,action,decision",...s.roles.flatMap(v=>v.grants.flatMap(x=>x.actions.map(I=>[v.name,x.resource,I,x.approvalRequired?"requires-approval":"allowed"].join(","))))];i.push({path:"architecture/access-matrix.csv",content:h.join(`
`)+`
`})}else if(t==="infrastructure-stack"){D(ke(s.services.map(x=>x.name)),"Servicios duplicados.");for(let x of s.services)D(ke(x.dependsOn)&&x.dependsOn.every(I=>I!==x.name&&s.services.some(p=>p.name===I)),"Dependencias duplicadas o inexistentes en "+x.name);let h=Be(s.services.map(x=>({ref:x.name,dependencies:x.dependsOn.map(I=>({ref:I}))})));D(h.ok,"Ciclo de servicios."),o={profile:"uiep-public-compose-v1",network:"internal",services:s.services},c=[{ref:"infra-stack",type:t,version:s.version,configuration:o}];let v=Object.fromEntries(s.services.map(x=>[x.name,{image:x.image,user:String(x.uid)+":"+x.uid,read_only:!0,cap_drop:["ALL"],security_opt:["no-new-privileges:true"],mem_limit:x.memoryMiB+"m",cpus:x.cpuMilli/1e3,pids_limit:128,networks:["isolated"],depends_on:x.dependsOn,pull_policy:"never",restart:"no"}]));i.push({path:"architecture/compose.yaml",content:We({services:v,networks:{isolated:{internal:!0}}})}),i.push({path:"architecture/start-order.json",content:We({order:h.order,ready:!1,notes:"Orden de dependencia, no readiness ni despliegue. Im\xE1genes deben existir localmente."})})}else{D(!["default","kube-system","kube-public","kube-node-lease"].includes(s.namespace),"Selecciona un namespace dedicado no reservado."),D(ke(s.workloads.map(v=>v.name)),"Workloads duplicados."),D(s.workloads.reduce((v,x)=>v+x.replicas,0)<=12,"M\xE1ximo total de 12 r\xE9plicas."),o={profile:"uiep-public-kubernetes-v1",namespace:s.namespace,workloads:s.workloads},c=[{ref:"deployment-plan",type:t,version:s.version,configuration:o}];let h=s.workloads.map(v=>{let x={"app.kubernetes.io/name":v.name,"app.kubernetes.io/part-of":s.id.slice(0,63).replace(/-+$/,"")};return{apiVersion:"apps/v1",kind:"Deployment",metadata:{name:v.name,namespace:s.namespace,labels:x},spec:{replicas:v.replicas,selector:{matchLabels:x},template:{metadata:{labels:x},spec:{automountServiceAccountToken:!1,enableServiceLinks:!1,securityContext:{runAsNonRoot:!0,runAsUser:v.uid,runAsGroup:v.uid,seccompProfile:{type:"RuntimeDefault"}},containers:[{name:v.name,image:v.image,imagePullPolicy:"Never",securityContext:{allowPrivilegeEscalation:!1,readOnlyRootFilesystem:!0,capabilities:{drop:["ALL"]}},resources:{requests:{cpu:v.cpuMilli+"m",memory:v.memoryMiB+"Mi"},limits:{cpu:v.cpuMilli+"m",memory:v.memoryMiB+"Mi"}}}]}}}}});i.push({path:"architecture/kubernetes.json",content:We({apiVersion:"v1",kind:"List",items:[...h,{apiVersion:"networking.k8s.io/v1",kind:"NetworkPolicy",metadata:{name:"deny-uiep-workloads",namespace:s.namespace},spec:{podSelector:{matchLabels:{"app.kubernetes.io/part-of":s.id.slice(0,63).replace(/-+$/,"")}},policyTypes:["Ingress","Egress"]}}]})}),i.push({path:"architecture/deployment-checklist.json",content:We({namespace:s.namespace,requirements:["namespace existente autorizado","im\xE1genes verificadas presentes localmente","CNI que aplique NetworkPolicy","revisi\xF3n y aprobaci\xF3n humana","validaci\xF3n independiente contra cluster objetivo"],applied:!1,imagesPulled:!1})})}i.push({path:"architecture/README.md",content:"# "+s.name+`

Perfil UES Project v1 declarativo, generado localmente. No es un kind independiente ni un runtime de UIEP. No ejecutado ni desplegado. No accede a host, cluster, im\xE1genes o proveedores. Los tags de im\xE1genes no se verifican; usa digest de una imagen conocida y auditada antes de operaci\xF3n externa. La red interna declarada y NetworkPolicy no equivalen a aislamiento de host; requieren runtime/CNI compatible. La matriz empresarial es una pol\xEDtica declarativa, no aplica autorizaci\xF3n real. Revisa manifiestos con herramientas del entorno autorizado.

Referencias de formato:
`+Na.map(h=>"- "+h).join(`
`)+`
`});let l={apiVersion:De,kind:"Project",metadata:{id:s.id,name:s.name,version:s.version},description:"Proyecto declarativo de arquitectura generado en navegador. Sin despliegue ni runtime.",artifacts:c,generation:{generator:{id:"uiep-public-architecture",version:"1.0.0"},inputSpecVersion:De,validations:[{name:"browser-configuration",passed:!0},{name:"ues-project-schema",passed:!0}]},lifecycle:{state:"generated",note:"Contrato local; no ejecutado, no instalado ni desplegado."}},d=ft(l);return d.ok?{ok:!0,document:d.spec,extraFiles:i}:d}catch(o){return{ok:!1,errors:{configuration:[o instanceof Error?o.message:String(o)]}}}}var Er=String.raw`import { readFileSync } from 'node:fs';
import { StringDecoder } from 'node:string_decoder';

const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
const modern = '2026-07-28';
const legacy = ['2025-11-25', '2025-06-18', '2024-11-05'];
const supported = [modern, ...legacy];
const prefix = 'io.modelcontextprotocol/';
const info = { name: manifest.spec.serverId, version: manifest.metadata.version };
const configuredTools = new Map(manifest.spec.tools.filter(t => t.exposed).map(t => [t.name, t]));
const prompts = new Map(manifest.spec.prompts.map(p => [p.name, p]));
const capabilities = { tools: { listChanged: false }, ...(prompts.size ? { prompts: { listChanged: false } } : {}) };
const maxFrame = 1024 * 1024;
const maxInflight = 8;
const active = new Map();
let legacyState = 'new';
let shuttingDown = false;
let nextUpstreamId = 0;

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validId = id => typeof id === 'string' || (typeof id === 'number' && Number.isSafeInteger(id));
const write = message => {
  if (!shuttingDown) process.stdout.write(JSON.stringify(message) + '\n');
};
class RpcError extends Error {
  constructor(code, message, data) { super(message); this.code = code; this.data = data; }
}
const fail = (code, message, data) => { throw new RpcError(code, message, data); };
const errorReply = (id, err) => {
  const error = err instanceof RpcError ? err : new RpcError(-32603, 'Internal error');
  return { jsonrpc: '2.0', ...(validId(id) ? { id } : { id: null }), error: { code: error.code, message: error.message, ...(error.data === undefined ? {} : { data: error.data }) } };
};

function upstreamConfig() {
  const raw = process.env.UIEP_MCP_URL;
  const token = process.env.UIEP_RUNTIME_TOKEN;
  if (!raw || typeof token !== 'string' || token.length < 8) fail(-32603, 'UIEP_MCP_URL and UIEP_RUNTIME_TOKEN must be configured');
  let url;
  try { url = new URL(raw); } catch { fail(-32603, 'Invalid UIEP_MCP_URL'); }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!(url.protocol === 'https:' || (url.protocol === 'http:' && loopback)) ||
      url.username || url.password || url.search || url.hash || url.pathname !== '/api/mcp-server') {
    fail(-32603, 'UIEP_MCP_URL requires HTTPS (or loopback HTTP), exact /api/mcp-server path, no inline credentials');
  }
  return { url, token };
}

async function boundedJson(response) {
  const reader = response.body?.getReader();
  if (!reader) fail(-32603, 'Empty upstream response');
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxFrame) { await reader.cancel(); fail(-32603, 'Oversized upstream response'); }
      chunks.push(Buffer.from(value));
    }
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!record(value)) fail(-32603, 'Invalid upstream response');
    return value;
  } finally { reader.releaseLock(); }
}

async function rpc(method, params, signal) {
  const { url, token } = upstreamConfig();
  const id = ++nextUpstreamId;
  const response = await fetch(url, {
    method: 'POST', redirect: 'error',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token, accept: 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  }).catch(() => fail(-32603, 'UIEP upstream unavailable or timed out'));
  if (!response.ok) fail(-32603, 'UIEP upstream request failed');
  const body = await boundedJson(response);
  if (body.jsonrpc !== '2.0' || body.id !== id || !record(body.result) || body.error)
    fail(-32603, 'UIEP upstream rejected the operation');
  return body.result;
}

async function availableTools(signal) {
  const result = await rpc('tools/list', {}, signal);
  if (!Array.isArray(result.tools)) fail(-32603, 'Invalid upstream tool list');
  const upstream = new Map(result.tools.filter(t => record(t) && typeof t.name === 'string' &&
    record(t.inputSchema) && t.inputSchema.type === 'object').map(t => [t.name, t]));
  return [...configuredTools.values()].filter(t => upstream.has(t.sourceToolId))
    .map(t => ({ name: t.name, ...(typeof t.description === 'string' && t.description ? { description: t.description } : {}),
      inputSchema: upstream.get(t.sourceToolId).inputSchema }));
}

function modernRequest(params) {
  return record(params._meta) && Object.keys(params._meta).some(key => key.startsWith(prefix));
}

function checkModern(params) {
  const meta = params._meta;
  if (!record(meta) || typeof meta[prefix + 'protocolVersion'] !== 'string')
    fail(-32602, 'Missing protocol version metadata');
  const requested = meta[prefix + 'protocolVersion'];
  if (requested !== modern) fail(-32022, 'Unsupported protocol version', { supported, requested });
  if (!record(meta[prefix + 'clientCapabilities'])) fail(-32602, 'Missing clientCapabilities metadata');
}
function modernResult(payload) { return { ...payload, resultType: 'complete', _meta: { [prefix + 'serverInfo']: info } }; }

async function perform(method, params, signal) {
  switch (method) {
    case 'ping': return {};
    case 'tools/list':
      if (params.cursor !== undefined) fail(-32602, 'Unknown cursor');
      return { tools: await availableTools(signal) };
    case 'tools/call': {
      if (typeof params.name !== 'string' || (params.arguments !== undefined && !record(params.arguments)))
        fail(-32602, 'Invalid tool parameters');
      const tool = configuredTools.get(params.name);
      if (!tool) fail(-32602, 'Tool not exposed by this manifest');
      // Both the export allowlist AND live backend allowlist must include it.
      const current = await availableTools(signal);
      if (!current.some(t => t.name === params.name)) fail(-32602, 'Tool not exposed by upstream');
      const result = await rpc('tools/call', { name: tool.sourceToolId, arguments: params.arguments ?? {} }, signal);
      if (!Array.isArray(result.content) || !result.content.every(x => record(x) && x.type === 'text' && typeof x.text === 'string') ||
          typeof result.isError !== 'boolean') fail(-32603, 'Invalid upstream tool response');
      return { content: result.content, isError: result.isError };
    }
    case 'prompts/list':
      if (!prompts.size) fail(-32601, 'Prompts not declared');
      if (params.cursor !== undefined) fail(-32602, 'Unknown cursor');
      return { prompts: [...prompts.values()].map(p => ({ name: p.name })) };
    case 'prompts/get': {
      if (!prompts.size) fail(-32601, 'Prompts not declared');
      const prompt = prompts.get(params.name);
      if (!prompt || (params.arguments !== undefined && (!record(params.arguments) || Object.keys(params.arguments).length)))
        fail(-32602, 'Unknown prompt or arguments; templates are static');
      return { messages: [{ role: 'user', content: { type: 'text', text: prompt.template } }] };
    }
    default: fail(-32601, 'Method not supported');
  }
}

async function request(msg, signal) {
  const params = msg.params ?? {};
  if (!record(params)) fail(-32602, 'Invalid params');
  if (msg.method === 'server/discover' || modernRequest(params)) {
    checkModern(params);
    if (msg.method === 'server/discover')
      return modernResult({ supportedVersions: supported, capabilities });
    return modernResult(await perform(msg.method, params, signal));
  }
  if (msg.method === 'initialize') {
    if (legacyState !== 'new' || typeof params.protocolVersion !== 'string' || !record(params.capabilities) ||
        !record(params.clientInfo) || typeof params.clientInfo.name !== 'string' || typeof params.clientInfo.version !== 'string')
      fail(-32602, 'Invalid initialize request');
    legacyState = 'initializing';
    return { protocolVersion: legacy.includes(params.protocolVersion) ? params.protocolVersion : legacy[0], capabilities, serverInfo: info };
  }
  if (msg.method === 'ping') return {};
  if (legacyState !== 'ready') fail(-32602, 'Initialize first or provide modern per-request metadata');
  return perform(msg.method, params, signal);
}

function processLine(line) {
  let msg;
  try { msg = JSON.parse(line); } catch { write(errorReply(null, new RpcError(-32700, 'Parse error'))); return; }
  if (!record(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    write(errorReply(msg?.id, new RpcError(-32600, 'Invalid request')));
    return;
  }
  if (!Object.hasOwn(msg, 'id')) {
    if (msg.method === 'notifications/initialized' && legacyState === 'initializing') legacyState = 'ready';
    if (msg.method === 'notifications/cancelled' && validId(msg.params?.requestId)) {
      const running = active.get(msg.params.requestId);
      if (running) { running.cancelled = true; running.controller.abort(); }
    }
    return; // Notifications have no response or tool side effect.
  }
  if (!validId(msg.id) || active.has(msg.id)) {
    write(errorReply(msg.id, new RpcError(-32600, 'Invalid or duplicate request ID')));
    return;
  }
  if (active.size >= maxInflight) {
    write(errorReply(msg.id, new RpcError(-32603, 'Too many in-flight requests')));
    return;
  }
  const running = { controller: new AbortController(), cancelled: false };
  active.set(msg.id, running);
  request(msg, running.controller.signal)
    .then(result => { if (!running.cancelled) write({ jsonrpc: '2.0', id: msg.id, result }); })
    .catch(err => { if (!running.cancelled) write(errorReply(msg.id, err)); })
    .finally(() => active.delete(msg.id));
}

const decoder = new StringDecoder('utf8');
let buffer = '';
process.stdin.on('data', chunk => {
  buffer += decoder.write(chunk);
  let split;
  while ((split = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, split);
    buffer = buffer.slice(split + 1);
    if (Buffer.byteLength(line) > maxFrame) { write(errorReply(null, new RpcError(-32600, 'Frame too large'))); continue; }
    if (line.trim()) processLine(line);
  }
  if (Buffer.byteLength(buffer) > maxFrame) {
    write(errorReply(null, new RpcError(-32600, 'Frame too large')));
    shutdown();
  }
});
function shutdown() {
  shuttingDown = true;
  process.stdin.pause();
  for (const running of active.values()) running.controller.abort();
}
process.stdin.on('end', shutdown);
process.stdin.on('error', shutdown);
process.stdin.resume();
`;function Ar(t){let e=R(t);if(!e.ok||e.spec.kind!=="McpServerManifest")throw new Error("Invalid MCP manifest export");let n=e.spec;if(new Set(n.spec.prompts.map(o=>o.name)).size!==n.spec.prompts.length)throw new Error("Duplicate MCP prompt names");let a="mcp-servers/"+n.metadata.id+"@"+n.metadata.version,s=["# UIEP MCP stdio adapter","","Generated from the registered declarative manifest. Run with Node.js >= 20.3 (no npm dependencies).","","The adapter implements MCP stdio, modern revision 2026-07-28 and legacy initialization","for 2025-11-25, 2025-06-18, and 2024-11-05. It bridges tool calls to the existing","authenticated UIEP HTTP JSON-RPC endpoint instead of reimplementing tools.","","1. Configure UIEP_MCP_URL as the complete trusted endpoint ending /api/mcp-server.","   HTTPS required except loopback HTTP. Redirects and inline credentials are rejected.","2. Provide UIEP_RUNTIME_TOKEN securely in the subprocess environment. This is a","   privileged runtime service credential: never share it or include it in exported files.","3. Launch with the MCP client using command node and args [absolute path to server.mjs].","4. The UIEP server must expose the required tool IDs in UIEP_MCP_EXPOSED_TOOLS;","   available tools are the intersection of that live list and this manifest.","","Static prompts are available only when declared. Resource entries are metadata only;","there is no resource reader, subscription, or arbitrary URI fetch. Tool policies and","validation remain on UIEP. Cancellation stops bridge waiting; it cannot guarantee","rollback of an upstream tool already in progress. This is not an autonomous deploy.","","References: https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning","https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio","https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle",""].join(`
`);return[{path:a+"/manifest.json",content:JSON.stringify(n,null,2)+`
`},{path:a+"/server.mjs",content:Er},{path:a+"/README.md",content:s}]}var Tr=String.raw`import { open, lstat } from 'node:fs/promises';
import { readFileSync, constants } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
const MAX_FILE = 1024 * 1024;
const MAX_TOTAL = 8 * MAX_FILE;
const MAX_FILES = 32;
const MAX_QUERY = 2000;
const CHUNK = 1200;
const OVERLAP = 120;
const extensions = new Set(['.txt', '.md', '.markdown', '.csv', '.json', '.log']);
const stopwords = new Set(('el la los las un una unos unas de del al a y o que como por para con es en se su sus mi tu no hay sobre cual cuales cuando donde quien quiero necesito puedes puedo dime texto the a an and or to of for from with is are be by in on at as my your can could would should what which when where who how need want please about').split(' '));
const hash = text => createHash('sha256').update(text).digest('hex');
function tokenize(text) {
  return (text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter(term => !stopwords.has(term));
}
const fail = message => { throw new Error(message); };
function parseArgs(argv) {
  const files = [];
  let query, topK = manifest.spec.retrieval.topK, minCoverage = 0.5;
  if (argv.length === 1 && ['--help', '-h'].includes(argv[0])) return null;
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i], value = argv[++i];
    if (value === undefined || value.startsWith('--')) fail('Missing value for ' + key);
    switch (key) {
      case '--file': files.push(value); break;
      case '--query': if (query !== undefined) fail('Duplicate --query'); query = value; break;
      case '--top-k': topK = Number(value); break;
      case '--min-coverage': minCoverage = Number(value); break;
      default: fail('Unknown option: ' + key);
    }
  }
  if (!query?.trim() || query.length > MAX_QUERY) fail('Provide a non-empty --query, at most ' + MAX_QUERY + ' characters');
  if (!files.length || files.length > MAX_FILES) fail('Provide 1 to ' + MAX_FILES + ' explicit --file paths');
  if (!Number.isInteger(topK) || topK < 1 || topK > 20) fail('top-k must be integer 1..20');
  if (!Number.isFinite(minCoverage) || minCoverage < 0 || minCoverage > 1) fail('min-coverage must be 0..1');
  return { files, query, topK, minCoverage };
}

async function ingest(file, remaining) {
  if (!extensions.has(path.extname(file).toLowerCase())) fail('Unsupported local text format: ' + file);
  const initial = await lstat(file);
  if (!initial.isFile() || initial.isSymbolicLink()) fail('Only explicit regular files are accepted: ' + file);
  const limit = Math.min(MAX_FILE, remaining);
  if (initial.size > limit) fail('Document or corpus size limit exceeded: ' + file);
  const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > limit) fail('Document or corpus size limit exceeded: ' + file);
    const bytes = Buffer.alloc(limit + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const result = await handle.read(bytes, offset, bytes.length - offset, offset);
      if (!result.bytesRead) break;
      offset += result.bytesRead;
    }
    if (offset > limit) fail('Document grew beyond allowed size: ' + file);
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, offset)); }
    catch { fail('File is not valid UTF-8: ' + file); }
    if (text.includes('\0')) fail('Binary/NUL content is not accepted: ' + file);
    return { source: file, text: text.replace(/\r\n?/g, '\n'), bytes: offset };
  } finally { await handle.close(); }
}

function lineAt(starts, offset) {
  let lo = 0, hi = starts.length;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (starts[mid] <= offset) lo = mid; else hi = mid;
  }
  return lo + 1;
}

function safeBoundary(text, offset) {
  if (offset > 0 && offset < text.length && /[\uDC00-\uDFFF]/.test(text[offset]) && /[\uD800-\uDBFF]/.test(text[offset - 1])) return offset - 1;
  return offset;
}

function chunksFor(doc, sourceIndex) {
  const starts = [0];
  for (let i = 0; i < doc.text.length; i++) if (doc.text[i] === '\n') starts.push(i + 1);
  const results = [];
  for (let start = 0; start < doc.text.length;) {
    let end = safeBoundary(doc.text, Math.min(doc.text.length, start + CHUNK));
    if (end < doc.text.length) {
      const breakAt = Math.max(doc.text.lastIndexOf('\n', end - 1), doc.text.lastIndexOf(' ', end - 1));
      if (breakAt >= start + CHUNK / 2) end = breakAt + 1;
    }
    const text = doc.text.slice(start, end);
    const tokens = tokenize(text);
    if (tokens.length) {
      const tf = new Map();
      for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1);
      results.push({ source: doc.source, sourceIndex, sourceHash: doc.hash, startOffset: start, endOffset: end,
        startLine: lineAt(starts, start), endLine: lineAt(starts, Math.max(start, end - 1)),
        length: tokens.length, tf, text });
    }
    if (end === doc.text.length) break;
    start = Math.max(start + 1, safeBoundary(doc.text, end - OVERLAP));
  }
  return results;
}

function retrieve(query, chunks, topK, minCoverage) {
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) fail('Query has no searchable terms');
  if (!chunks.length) return [];
  const n = chunks.length;
  const avg = chunks.reduce((sum, chunk) => sum + chunk.length, 0) / n;
  const weights = new Map();
  for (const term of terms) {
    const df = chunks.reduce((sum, chunk) => sum + Number(chunk.tf.has(term)), 0);
    // BM25 inverse document frequency (strictly positive).
    weights.set(term, Math.log(1 + (n - df + 0.5) / (df + 0.5)));
  }
  const totalWeight = [...weights.values()].reduce((sum, weight) => sum + weight, 0);
  const ranked = [];
  for (const chunk of chunks) {
    let matchedWeight = 0, bm25 = 0;
    const matchedTerms = [];
    for (const [term, weight] of weights) {
      const tf = chunk.tf.get(term);
      if (!tf) continue;
      matchedWeight += weight;
      matchedTerms.push(term);
      bm25 += weight * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * chunk.length / avg));
    }
    const coverage = matchedWeight / totalWeight;
    if (matchedWeight > 0 && coverage >= minCoverage) ranked.push({ ...chunk, coverage, bm25, matchedTerms });
  }
  ranked.sort((a, b) => b.coverage - a.coverage || b.bm25 - a.bm25 ||
    a.sourceIndex - b.sourceIndex || a.startOffset - b.startOffset);
  return ranked.slice(0, topK).map((chunk, i) => ({
    citation: '[' + (i + 1) + ']', source: chunk.source, sourceHash: chunk.sourceHash,
    startLine: chunk.startLine, endLine: chunk.endLine, startOffset: chunk.startOffset, endOffset: chunk.endOffset,
    coverage: Number(chunk.coverage.toFixed(6)), bm25: Number(chunk.bm25.toFixed(6)), matchedTerms: chunk.matchedTerms, text: chunk.text,
  }));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args) {
    process.stdout.write('Usage: node rag.mjs --query "query" --file document.txt [--file other.md] [--top-k 4] [--min-coverage 0.5]\n');
    return;
  }
  let remaining = MAX_TOTAL;
  const documents = [], seen = new Set();
  for (const file of args.files) {
    const resolved = path.resolve(file);
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    const doc = await ingest(file, remaining);
    remaining -= doc.bytes;
    doc.hash = hash(doc.text);
    documents.push(doc);
  }
  const chunks = documents.flatMap(chunksFor);
  const hits = retrieve(args.query, chunks, args.topK, args.minCoverage);
  process.stdout.write(JSON.stringify({
    mode: 'lexical-retrieval-only', algorithm: 'idf-weighted-query-coverage+bm25-ranking',
    query: args.query, topK: args.topK, minCoverage: args.minCoverage,
    documents: documents.length, chunks: chunks.length, hits,
    context: hits.map(hit => hit.citation + ' ' + hit.source + ':' + hit.startLine + '-' + hit.endLine + '\n' + hit.text).join('\n\n'),
  }, null, 2) + '\n');
}

main().catch(error => {
  process.stderr.write('Local RAG: ' + error.message + '\n');
  process.exitCode = 2;
});
`;function Rr(t){let e=R(t);if(!e.ok||e.spec.kind!=="RagSystem")throw new Error("Invalid RagSystem export");let n=e.spec,a="rag/"+n.metadata.id+"@"+n.metadata.version,s=["# Portable local retrieval \xB7 UIEP RagSystem","","Run with Node.js >= 20 (no additional dependencies). Example:","",'node rag.mjs --query "certificados vpn" --file guia.md --file notas.txt',"","This program builds an in-memory lexical index from explicit local UTF-8 files.","It returns matching passages with [n] citations, input path, SHA-256 of","LF-normalized text, 1-based line range and zero-based UTF-16 offsets.","The end offset is exclusive. No documents are included automatically.","","IDF-weighted query coverage is a value 0..1, not a probability or","a semantic embedding score. BM25 is the rank tie-breaker. topK defaults","to the RagSystem manifest; --min-coverage defaults to 0.5 and can be","adjusted independently. No-hit queries produce empty context, not generated answers.","","Limits: 32 explicit .txt/.md/.markdown/.csv/.json/.log files, 1 MiB per file,","8 MiB total, 2,000 query characters, 20 maximum hits, no recursion or symlinks.","JSON/CSV are treated as plain text; PDF, Office, OCR, embeddings and LLM","answer synthesis are not included. Output contains the input paths and excerpts;","handle it as private data. No network, credentials, or persistent index.","","The existing UIEP semantic retrieval runtime is unchanged. The manifest","bindings/source IDs remain provenance only and its semantic minScore and","evaluation thresholds are not used in this separate lexical retrieval program.",""].join(`
`);return[{path:a+"/manifest.json",content:JSON.stringify(n,null,2)+`
`},{path:a+"/rag.mjs",content:Tr},{path:a+"/README.md",content:s}]}var Pr=String.raw`import { readFileSync, openSync, readSync, fstatSync, closeSync, constants } from 'node:fs';
import { createHash } from 'node:crypto';

const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));
const offline = manifest.spec.offlineChecks;
const MAX_OUTPUT = 64000, MAX_FILE = 8 * 1024 * 1024;
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const idPattern = /^[a-z0-9][a-z0-9-]{2,63}$/;
class InputError extends Error { constructor(code) { super(code); this.code = code; } }
const fail = code => { throw new InputError(code); };
const hash = text => createHash('sha256').update(text, 'utf8').digest('hex');

function configuredCases() {
  if (!offline || offline.version !== 'uiep-output-checks-v1' || !Array.isArray(offline.cases) ||
      !offline.cases.length || offline.cases.length > 100) fail('no_offline_cases');
  const ids = new Set();
  for (const c of offline.cases) {
    if (!record(c) || !idPattern.test(c.id ?? '') || ids.has(c.id) || !Array.isArray(c.checks) || !c.checks.length || c.checks.length > 32)
      fail('invalid_case_manifest');
    ids.add(c.id);
  }
  return offline.cases;
}
function readLocal(file) {
  const fd = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.size > MAX_FILE) fail('results_file_limit');
    const buf = Buffer.alloc(stat.size + 1);
    let offset = 0;
    while (offset < buf.length) {
      const n = readSync(fd, buf, offset, buf.length - offset, offset);
      if (!n) break;
      offset += n;
    }
    if (offset > stat.size) fail('results_file_changed');
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buf.subarray(0, offset)));
  } finally { closeSync(fd); }
}
function loadResults(raw, cases) {
  if (!record(raw) || raw.version !== 'uiep-output-results-v1' || !Array.isArray(raw.results) ||
      raw.results.length > 100 || Object.keys(raw).some(key => !['version', 'results'].includes(key))) fail('invalid_results');
  const known = new Set(cases.map(item => item.id)), outputs = new Map();
  for (const row of raw.results) {
    if (!record(row) || typeof row.caseId !== 'string' || typeof row.output !== 'string' ||
        row.output.length > MAX_OUTPUT || Object.keys(row).some(key => !['caseId', 'output'].includes(key))) fail('invalid_result');
    if (!known.has(row.caseId)) fail('unknown_case');
    if (outputs.has(row.caseId)) fail('duplicate_case');
    outputs.set(row.caseId, row.output);
  }
  return outputs;
}
function jsonPointer(value, pointer) {
  if (typeof pointer !== 'string' || pointer.length > 256 || !/^(?:\/(?:[^~/]|~[01])*)*$/.test(pointer)) fail('invalid_pointer');
  if (pointer === '') return { found: true, value };
  for (const raw of pointer.slice(1).split('/')) {
    const key = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    if (Array.isArray(value)) {
      if (!/^(?:0|[1-9]\d*)$/.test(key) || !Number.isSafeInteger(Number(key)) || !own(value, key)) return { found: false };
    } else if (!record(value) || !own(value, key)) return { found: false };
    value = value[key];
  }
  return { found: true, value };
}
function jsonType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'number' && !Number.isFinite(value)) return 'nonfinite';
  return typeof value;
}
function evaluateCheck(check, output, parsed) {
  const pass = value => ({ passed: Boolean(value), reason: value ? 'matched' : 'mismatch' });
  if (!record(check)) fail('invalid_check');
  switch (check.kind) {
    case 'text-equals':
    case 'text-contains':
    case 'text-excludes':
      if (typeof check.value !== 'string' || (check.kind !== 'text-equals' && !check.value)) fail('invalid_check');
      if (check.kind === 'text-equals') return pass(output === check.value);
      return pass(check.kind === 'text-contains' ? output.includes(check.value) : !output.includes(check.value));
    case 'max-chars':
    case 'min-chars':
      if (!Number.isInteger(check.value) || check.value < 0 || check.value > MAX_OUTPUT) fail('invalid_check');
      return pass(check.kind === 'max-chars' ? output.length <= check.value : output.length >= check.value);
    case 'json-valid': return { passed: parsed.ok, reason: parsed.ok ? 'matched' : 'invalid_json' };
    case 'json-exists':
    case 'json-absent':
    case 'json-type':
    case 'json-equals': {
      if (!parsed.ok) return { passed: false, reason: 'invalid_json' };
      const found = jsonPointer(parsed.value, check.pointer);
      if (check.kind === 'json-exists') return pass(found.found);
      // Invalid JSON never passes an absence assertion.
      if (check.kind === 'json-absent') return pass(!found.found);
      if (!found.found) return { passed: false, reason: 'missing_pointer' };
      if (check.kind === 'json-type') {
        if (!['object', 'array', 'string', 'number', 'boolean', 'null'].includes(check.value)) fail('invalid_check');
        return pass(jsonType(found.value) === check.value);
      }
      if (!(check.value === null || ['string', 'number', 'boolean'].includes(typeof check.value)) ||
          (typeof check.value === 'number' && !Number.isFinite(check.value))) fail('invalid_check');
      return pass(found.value === check.value);
    }
    default: fail('invalid_check');
  }
}
function evaluate(cases, outputs) {
  const results = cases.map(c => {
    if (!outputs.has(c.id)) return { caseId: c.id, ...(c.label ? { label: c.label } : {}), passed: false, reason: 'missing_output',
      checks: c.checks.map((check, index) => ({ index, kind: check.kind, passed: false, reason: 'missing_output' })) };
    const output = outputs.get(c.id);
    let parsed;
    try { parsed = { ok: true, value: JSON.parse(output) }; } catch { parsed = { ok: false }; }
    const checks = c.checks.map((check, index) => ({
      index, kind: check.kind, ...(check.label ? { label: check.label } : {}), ...evaluateCheck(check, output, parsed),
    }));
    return { caseId: c.id, ...(c.label ? { label: c.label } : {}), passed: checks.every(check => check.passed),
      sha256: hash(output), outputChars: output.length, checks };
  });
  const passed = results.filter(c => c.passed).length;
  return { version: 'uiep-output-report-v1', mode: 'captured-output-contract-checks',
    ok: passed === results.length, total: results.length, passed, failed: results.length - passed,
    missing: results.filter(c => c.reason === 'missing_output').length, cases: results };
}
function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === '--help') {
    process.stdout.write('node harness.mjs list\nnode harness.mjs evaluate --results <captured-output.json>\n');
    return;
  }
  const cases = configuredCases();
  if (command === 'list' && !args.length) {
    process.stdout.write(JSON.stringify({ version: offline.version, cases: cases.map(c => ({ caseId: c.id, label: c.label, checkKinds: c.checks.map(x => x.kind) })) }, null, 2) + '\n');
    return;
  }
  if (command !== 'evaluate' || args.length !== 2 || args[0] !== '--results') fail('invalid_cli');
  const report = evaluate(cases, loadResults(readLocal(args[1]), cases));
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (!report.ok) process.exitCode = 1;
}
try { main(); } catch (error) {
  // Never report actual output, expected text, parse excerpts or path contents.
  process.stderr.write(JSON.stringify({ error: error instanceof InputError ? error.code : 'invalid_input' }) + '\n');
  process.exitCode = 2;
}
`;function Cr(t){let e=R(t);if(!e.ok||e.spec.kind!=="Harness")throw new Error("Invalid Harness export");let n=e.spec,a="harness/"+n.metadata.id+"@"+n.metadata.version,s=["# Portable Harness \xB7 captured output contract checks","","Node.js >=20. No dependencies, network, model calls, credentials or automatic agent execution.","","node harness.mjs list","node harness.mjs evaluate --results actual.json","","The local JSON file must use the following structure (example shape only):",'{ "version": "uiep-output-results-v1", "results": [{ "caseId": "your-case-id", "output": "actual captured output" }] }',"Provide one output recorded by your own authorized process per offline case. No outputs","are generated or guessed by this tool. Native fixtures, targets, tools and dataset refs remain","in the manifest for provenance and are not automatically evaluated here.","","offlineChecks cases declare literal equality/contains/excludes, UTF-16 length bounds,","JSON validity, RFC 6901 JSON Pointer existence/absence/type/equality to primitive scalars.","Every check for every case must pass. Missing outputs fail, duplicate/unknown case IDs and","malformed input are errors, invalid JSON never passes a JSON absence assertion.","Prototype/inherited properties are not traversed. An empty pointer denotes the JSON root.","","Exit 0 = every configured case passed; exit 1 = at least one check or case failed;","exit 2 = invalid input/manifest or no offline cases. The report lists results per check","and contains hashes and lengths, not actual output or expected values. A hash is not","anonymization or evidence that a claimed output came from a particular model.","","Limits: 100 cases, 32 checks each, 64,000 UTF-16 chars per output, 8 MiB results file.","Only explicit regular local files are read. The program writes no persistent files.","","These are deterministic tests of captured data, NOT semantic checks, safety/authorization","guardrails, proof of model quality or native sandbox Harness execution.",""].join(`
`);return[{path:a+"/manifest.json",content:JSON.stringify(n,null,2)+`
`},{path:a+"/harness.mjs",content:Pr},{path:a+"/README.md",content:s}]}var Or=String.raw`'use strict';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
function validate(fields, input) {
  const values = Object.create(null), errors = [];
  if (!record(input)) return { ok: false, values, errors: [{ field: '$', reason: 'object_required' }] };
  const names = new Set(fields.map(f => f.name));
  for (const key of Object.keys(input)) if (!names.has(key)) errors.push({ field: key, reason: 'unknown_field' });
  for (const field of fields) {
    const value = own(input, field.name) ? input[field.name] : undefined;
    const error = reason => errors.push({ field: field.name, reason });
    if (value === undefined || value === null || value === '') {
      if (field.required !== false) error('required');
      continue;
    }
    const valid = field.type === 'array' ? Array.isArray(value) : field.type === 'object' ? record(value) :
      field.type === 'number' ? typeof value === 'number' && Number.isFinite(value) : typeof value === field.type;
    if (!valid) { error('expected_' + field.type); continue; }
    for (const c of field.constraints ?? []) {
      if (c.kind === 'min' && value < c.value) error('min');
      if (c.kind === 'max' && value > c.value) error('max');
      if (c.kind === 'maxLength' && value.length > c.value) error('maxLength');
      if (c.kind === 'enum' && !c.value.split('|').includes(value)) error('enum');
      if (c.kind === 'pattern' && !new RegExp(c.value, 'u').test(value)) error('pattern');
    }
    values[field.name] = value;
  }
  return { ok: errors.length === 0, values, errors };
}
function fromQuery(fields, params) {
  const output = Object.create(null);
  const map = new Map(fields.map(f => [f.name, f]));
  for (const [name, raw] of params) {
    if (own(output, name)) throw Error('duplicate_query_field');
    const type = map.get(name)?.type;
    if (type === 'number' && raw.trim() && Number.isFinite(Number(raw))) output[name] = Number(raw);
    else if (type === 'boolean' && ['true', 'false'].includes(raw)) output[name] = raw === 'true';
    else if (type === 'object' || type === 'array') {
      try { output[name] = JSON.parse(raw); } catch { output[name] = raw; }
    } else output[name] = raw;
  }
  return output;
}
module.exports = { validate, fromQuery };
`,Nr=String.raw`'use strict';
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { timingSafeEqual } = require('node:crypto');
const path = require('node:path');
const contract = require('./contract.json');
const { validate, fromQuery } = require('./validator');
const maxBody = 64 * 1024;
const endpoints = contract.spec.endpoints;
const fixed = new Map([
  ['/', ['public/index.html', 'text/html; charset=utf-8']],
  ['/assets/style.css', ['public/style.css', 'text/css; charset=utf-8']],
  ['/assets/app.js', ['public/app.js', 'text/javascript; charset=utf-8']],
  ['/contract.json', ['contract.json', 'application/json; charset=utf-8']],
]);
function reply(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function auth(req, env) {
  if (contract.spec.auth.type === 'none') return true;
  const token = env.SOURCE_PROJECT_TOKEN;
  if (typeof token !== 'string' || token.length < 16) return false;
  const expected = Buffer.from('Bearer ' + token), actual = Buffer.from(req.headers.authorization ?? '');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
async function body(req) {
  if ((req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    if (req.headers['content-length'] || req.headers['transfer-encoding']) throw Object.assign(Error('json_content_type_required'), { status: 415 });
    return {};
  }
  if (Number(req.headers['content-length'] || 0) > maxBody) {
    req.resume(); throw Object.assign(Error('payload_too_large'), { status: 413 });
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0, settled = false;
    req.on('data', chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBody) {
        settled = true; chunks.length = 0;
        reject(Object.assign(Error('payload_too_large'), { status: 413 }));
      } else chunks.push(chunk);
    });
    req.once('end', () => {
      if (settled) return;
      settled = true;
      try { resolve(size ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch { reject(Object.assign(Error('invalid_json'), { status: 400 })); }
    });
    req.once('error', err => { if (!settled) { settled = true; reject(err); } });
  });
}
function createServer(env = process.env) {
  const windows = new Map();
  function rateAllow(ep) {
    if (!ep.rateLimit) return true;
    const now = Date.now(), limit = ep.rateLimit;
    let record = windows.get(ep.id);
    if (!record || now - record.start >= limit.windowMs) { record = { start: now, count: 0 }; windows.set(ep.id, record); }
    return ++record.count <= limit.max;
  }
  return http.createServer({ requestTimeout: 10000, headersTimeout: 8000, maxHeaderSize: 16384 }, async (req, res) => {
    try {
      const host = req.headers.host ?? '';
      if (!/^(?:127\.0\.0\.1|localhost)(?::\d{1,5})?$/.test(host)) return reply(res, 403, { error: 'local_host_required' });
      if (typeof req.url !== 'string' || !req.url.startsWith('/') || req.url.startsWith('//')) return reply(res, 400, { error: 'invalid_path' });
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method === 'GET' && fixed.has(url.pathname)) {
        const [file, type] = fixed.get(url.pathname), contents = readFileSync(path.join(__dirname, file), 'utf8');
        return reply(res, 200, type.startsWith('application/json') ? JSON.parse(contents) : contents, type);
      }
      if (req.method === 'GET' && url.pathname === '/health')
        return reply(res, 200, { ok: true, mode: 'contract-lab', origin: contract.metadata.id + '@' + contract.metadata.version });
      let ep;
      const responseCheck = url.pathname === '/__uiep/validate-response';
      if (responseCheck) {
        if (req.method !== 'POST') return reply(res, 405, { error: 'method_not_allowed' });
        ep = endpoints.find(e => e.id === url.searchParams.get('endpoint'));
      } else {
        const matches = endpoints.filter(e => e.path === url.pathname);
        if (!matches.length) return reply(res, 404, { error: 'unknown_endpoint' });
        ep = matches.find(e => e.method === req.method);
        if (!ep) return reply(res, 405, { error: 'method_not_allowed', allowed: matches.map(e => e.method) });
      }
      if (!ep) return reply(res, 404, { error: 'unknown_endpoint' });
      if (!auth(req, env)) return reply(res, 401, { error: 'local_preview_token_required' });
      if (!responseCheck && !rateAllow(ep)) return reply(res, 429, { error: 'rate_limited' });
      const fields = responseCheck ? ep.response : ep.request;
      let input;
      try { input = req.method === 'GET' ? fromQuery(fields, url.searchParams) : await body(req); }
      catch (err) { return reply(res, err.status || 422, { error: err.message }); }
      const result = validate(fields, input);
      if (!result.ok) return reply(res, 422, { error: 'contract_validation_failed', details: result.errors });
      if (responseCheck) return reply(res, 200, { endpoint: ep.id, mode: 'response-validation', valid: true, validated: result.values });
      if (ep.agentBinding) return reply(res, 501, { endpoint: ep.id, error: 'agent_integration_required', validated: result.values, businessImplemented: false });
      return reply(res, 200, { endpoint: ep.id, mode: 'request-validation', validated: result.values, businessImplemented: false });
    } catch { if (!res.headersSent) reply(res, 500, { error: 'internal_error' }); }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('Invalid PORT');
  const server = createServer();
  server.listen(port, '127.0.0.1', () => console.log('Contract Lab on http://127.0.0.1:' + server.address().port));
}
module.exports = { createServer };
`,Mr=`<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>UIEP \xB7 API Contract Lab</title><link rel="stylesheet" href="/assets/style.css">
<main><header><span>UIEP \xB7 ENTORNO LOCAL</span><h1 id="title">API Contract Lab</h1><p>Explora y valida el contrato API sin ejecutar negocio, agentes ni conexiones externas.</p></header>
<section class="panel"><h2>Contrato</h2><p id="description"></p><label>Endpoint<select id="endpoint"></select></label><p id="summary"></p>
<label>Operaci\xF3n<select id="mode"><option value="request">Validar solicitud</option><option value="response">Validar respuesta de ejemplo</option></select></label>
<label id="auth-box" hidden>Token local del laboratorio<input id="token" type="password" autocomplete="off"></label>
<h3>Campos declarados</h3><div id="fields"></div><label>Entrada (JSON)<textarea id="payload" rows="8">{}</textarea></label>
<button id="run" type="button">Validar</button></section>
<section class="panel"><h2>Resultado</h2><p id="status" role="status">Carga un endpoint y valida una entrada.</p><pre id="result"></pre></section></main>
<script src="/assets/app.js"><\/script></html>`,Vr="*{box-sizing:border-box}body{margin:0;background:#080e1a;color:#ecf5ff;font:16px/1.5 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:2rem}header{border-bottom:1px solid #264a87;padding-bottom:1rem;margin-bottom:1rem}header span{font-size:.77rem;letter-spacing:.18em;color:#57c9ff}h1{font-size:clamp(2rem,4vw,3rem);margin:.35em 0}h2{margin-top:0}.panel{padding:1.4rem;margin-bottom:1rem;border:1px solid #29446c;border-radius:12px;background:#111b2d}label{display:block;margin:.8rem 0}select,input,textarea{display:block;width:100%;margin-top:.3rem;background:#060b14;color:inherit;border:1px solid #365578;border-radius:6px;padding:.65rem;font:inherit}textarea,pre{font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}button{padding:.75rem 1.4rem;border:0;border-radius:6px;background:#45c4ee;color:#021323;font-weight:700;cursor:pointer}button:disabled{opacity:.5}.panel p{color:#bacbe0}#fields{font:14px/1.5 ui-monospace,monospace}.field{padding:.25rem 0;border-bottom:1px solid #263a56}[hidden]{display:none}@media(max-width:600px){main{padding:1rem}.panel{padding:1rem}}",Lr=String.raw`'use strict';
const $ = id => document.getElementById(id);
let contract;
function endpoint() { return contract.spec.endpoints.find(e => e.id === $('endpoint').value); }
function update() {
  const ep = endpoint(), fields = $('mode').value === 'response' ? ep.response : ep.request;
  $('summary').textContent = ep.summary + (ep.agentBinding ? ' · Agente declarado (no conectado a este laboratorio)' : '');
  $('fields').replaceChildren();
  for (const field of fields) {
    const line = document.createElement('div');
    line.className = 'field';
    line.textContent = field.name + ': ' + field.type + (field.required ? ' · obligatorio' : ' · opcional') +
      (field.constraints?.length ? ' · ' + field.constraints.map(c => c.kind + '=' + c.value).join(', ') : '');
    $('fields').append(line);
  }
  $('payload').value = '{}';
}
async function init() {
  contract = await (await fetch('/contract.json')).json();
  $('title').textContent = contract.spec.title || contract.metadata.name;
  $('description').textContent = 'Validación local · ' + contract.metadata.id + '@' + contract.metadata.version;
  $('auth-box').hidden = contract.spec.auth.type === 'none';
  for (const ep of contract.spec.endpoints) {
    const option = document.createElement('option');
    option.value = ep.id; option.textContent = ep.method + ' ' + ep.path;
    $('endpoint').append(option);
  }
  $('endpoint').addEventListener('change', update);
  $('mode').addEventListener('change', update);
  update();
}
$('run').addEventListener('click', async () => {
  $('run').disabled = true;
  try {
    const ep = endpoint(), data = JSON.parse($('payload').value);
    const responseCheck = $('mode').value === 'response';
    const method = responseCheck ? 'POST' : ep.method;
    let url = responseCheck ? '/__uiep/validate-response?endpoint=' + encodeURIComponent(ep.id) : ep.path;
    const headers = { 'content-type': 'application/json' };
    if ($('token').value) headers.authorization = 'Bearer ' + $('token').value;
    if (method === 'GET') {
      const query = new URLSearchParams(Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
      if (query.size) url += '?' + query.toString();
    }
    const response = await fetch(url, { method, headers, ...(method === 'GET' ? {} : { body: JSON.stringify(data) }) });
    $('status').textContent = 'HTTP ' + response.status + ' · Resultado del laboratorio';
    $('result').textContent = JSON.stringify(await response.json(), null, 2);
  } catch (error) { $('status').textContent = 'No se pudo validar'; $('result').textContent = String(error.message); }
  finally { $('run').disabled = false; }
});
init().catch(error => { $('status').textContent = String(error.message); $('run').disabled = true; });
`,zr=String.raw`'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('../server');
const { validate } = require('../validator');
const contract = require('../contract.json');
test('portable project: validation engine handles real constraints and rejects unknown fields', () => {
  const fields = [{ name: 'value', type: 'number', required: true, constraints: [{ kind: 'min', value: 2 }] }];
  assert.equal(validate(fields, { value: 3 }).ok, true);
  assert.equal(validate(fields, { value: 1 }).ok, false);
  assert.equal(validate(fields, { value: 3, unknown: true }).ok, false);
});
test('portable project: real loopback server and contract explorer', async () => {
  const labFixture = { bearer: 'local-test-only-contract-token' };
  const token = labFixture.bearer;
  const server = createServer({ SOURCE_PROJECT_TOKEN: token }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    assert.equal((await (await fetch(base + '/health')).json()).ok, true);
    assert.ok((await (await fetch(base + '/')).text()).includes('API Contract Lab'));
    assert.equal((await (await fetch(base + '/contract.json')).json()).metadata.id, contract.metadata.id);
    let missing = '/__uiep-missing';
    while (contract.spec.endpoints.some(e => e.path === missing)) missing += '-x';
    assert.equal((await fetch(base + missing)).status, 404);
    const ep = contract.spec.endpoints[0], opts = { method: ep.method, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, ...(ep.method === 'GET' ? {} : { body: '{}' }) };
    const response = await fetch(base + ep.path, opts);
    assert.ok([200, 422, 501].includes(response.status), 'contract endpoint exists and is not simulated');
    if (contract.spec.auth.type !== 'none') {
      const noAuth = await fetch(base + ep.path, { ...opts, headers: { 'content-type': 'application/json' } });
      assert.equal(noAuth.status, 401);
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
});
`;var Ma=new Set(["/","/health","/contract.json","/assets/style.css","/assets/app.js","/__uiep/validate-response"]),Va=/^\^(?:[A-Za-z0-9 _.-]+|(?:\[[A-Za-z0-9_ -]+\]|\\[dw])(?:[?+*]|\{\d{1,3}(?:,\d{1,3})?\})?)\$$/;function qr(t){let e=R(t);if(!e.ok||e.spec.kind!=="ApiPlatform")return{ok:!1,errors:{apiId:["contrato ApiPlatform inv\xE1lido"]}};let n=e.spec,a=[];for(let s of n.spec.endpoints){(!/^\/[A-Za-z0-9._~/-]*$/.test(s.path)||s.path.includes("//")||s.path.split("/").some(o=>o==="."||o==="..")||Ma.has(s.path))&&a.push(s.id+": se requieren rutas HTTP literales, no reservadas, sin par\xE1metros ni traversal");for(let o of[s.request,s.response]){new Set(o.map(i=>i.name)).size!==o.length&&a.push(s.id+": campos duplicados");for(let i of o)for(let c of i.constraints){let l=s.id+"."+i.name+": ";if(c.kind==="min"||c.kind==="max")(i.type!=="number"||typeof c.value!="number"||!Number.isFinite(c.value))&&a.push(l+"min/max requieren un n\xFAmero");else if(c.kind==="maxLength")(i.type!=="string"||typeof c.value!="number"||!Number.isInteger(c.value)||c.value<0||c.value>65536)&&a.push(l+"maxLength requiere un entero de 0 a 65536 en texto");else if(c.kind==="enum")(i.type!=="string"||typeof c.value!="string"||c.value.split("|").some(d=>!d))&&a.push(l+"enum requiere alternativas de texto no vac\xEDas separadas por |");else if(i.type!=="string"||typeof c.value!="string"||!Va.test(c.value))a.push(l+"pattern fuera del subconjunto seguro: use literal anclado o una clase de caracteres anclada con cuantificador");else try{new RegExp(c.value,"u")}catch{a.push(l+"pattern inv\xE1lido")}}}}return a.length?{ok:!1,errors:{contract:a}}:{ok:!0,contract:n}}function $r(t,e){let n={name:"uiep-generated-"+t.metadata.id,version:e,private:!0,engines:{node:">=20"},scripts:{start:"node server.js",build:"node --check server.js && node --check validator.js && node --check public/app.js",test:"node --test test/*.test.js"}};return{"package.json":JSON.stringify(n,null,2)+`
`,"contract.json":JSON.stringify(t,null,2)+`
`,"server.js":Nr,"validator.js":Or,"public/index.html":Mr,"public/style.css":Vr,"public/app.js":Lr,"test/contract.test.js":zr,"README.md":["# UIEP API Contract Lab","","Generated from "+t.metadata.id+"@"+t.metadata.version+". A runnable, dependency-free local HTTP API contract validation application.","","Run Node >=20: npm run build; npm test; npm start; browse http://127.0.0.1:3000.","No npm install, paid APIs, storage, or internet required. PORT can be changed.","","For auth bearer or console-session contracts, set SOURCE_PROJECT_TOKEN (at least 16 characters)","in the process environment and enter it in the local UI. This is a local preview barrier,","not an implementation of UIEP console sessions. The server binds to loopback only.","","Routes validate input and return an explicitly labeled contract preview; test response","examples in the explorer. An agent-bound endpoint returns 501 after valid input, because","the external project does not deploy agents, create business data, or call an LLM.","Patterns accept a deliberately restricted anchored regex subset to avoid unsafe patterns.","Only literal HTTP paths, typed requests, simple constraints and declared rate limits are supported.","","UIEP never executes exported source on the UIEP host itself; this package must run externally.",""].join(`
`)}}var Ur=`"use strict";
(function(root) {
  const LIMIT = 80, TEXT_LIMIT = 400, FILE_LIMIT = 128000;
  const fail = message => { throw new Error(message); };
  function text(value) {
    if (typeof value !== "string" || !value.trim() || value.length > TEXT_LIMIT) fail("Escribe entre 1 y 400 caracteres.");
    return value.trim();
  }
  function validate(value) {
    if (!value || Object.getPrototypeOf(value) !== Object.prototype || value.version !== 1 || !Array.isArray(value.items) || value.items.length > LIMIT) fail("Formato de tablero no v\xE1lido.");
    const seen = new Set();
    return { version: 1, items: value.items.map(item => {
      if (!item || Object.getPrototypeOf(item) !== Object.prototype || typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(item.id) || typeof item.done !== "boolean" || seen.has(item.id)) fail("Tarea inv\xE1lida o duplicada.");
      seen.add(item.id); return { id: item.id, text: text(item.text), done: item.done };
    }) };
  }
  function add(board, id, value) { return validate({version: 1, items: [...validate(board).items, {id, text: text(value), done: false}]}); }
  function edit(board,id,value) { let found=false; const items=validate(board).items.map(item => item.id===id ? (found=true,{...item,text:text(value)}) : item); if (!found) fail("No existe la tarea."); return validate({version:1,items}); }
  function toggle(board,id) { let found=false; const items=validate(board).items.map(item => item.id===id ? (found=true,{...item,done:!item.done}) : item); if (!found) fail("No existe la tarea."); return validate({version:1,items}); }
  function remove(board,id) { const items=validate(board).items; if (!items.some(item=>item.id===id)) fail("No existe la tarea."); return {version:1,items:items.filter(item=>item.id!==id)}; }
  function merge(board,raw) {
    if (typeof raw !== "string" || new TextEncoder().encode(raw).length > FILE_LIMIT) fail("Archivo demasiado grande.");
    const current=validate(board), incoming=validate(JSON.parse(raw));
    const existing=new Map(current.items.map(item=>[item.id,item]));
    for (const item of incoming.items) {
      const known=existing.get(item.id);
      if (known && (known.text!==item.text || known.done!==item.done)) fail("IDs en conflicto; no se ha cambiado el tablero.");
      if (!known) existing.set(item.id,item);
    }
    return validate({version:1,items:[...existing.values()]});
  }
  const api=Object.freeze({LIMIT,TEXT_LIMIT,FILE_LIMIT,validate,add,edit,toggle,remove,merge});
  if (typeof module !== "undefined" && module.exports) module.exports=api;
  else root.UIEP_BOARD=api;
})(globalThis);
`,Zr=`<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tablero local</title><link rel="stylesheet" href="popup.css"></head>
<body><main><header><span class="tag">UIEP \xB7 EXTENSI\xD3N LOCAL</span><h1 id="title">Tablero</h1><p id="subtitle"></p></header>
<form id="create"><label for="new">Nueva tarea o nota</label><textarea id="new" maxlength="400" rows="2" required></textarea><button type="submit">A\xF1adir</button></form>
<p id="status" role="status" aria-live="polite"></p><p id="count"></p><ul id="items" aria-label="Tareas"></ul>
<footer><button id="export" type="button">Exportar JSON</button><button id="import" type="button">Importar JSON</button><input id="file" type="file" accept=".json,application/json" hidden><p>Solo almacenamiento local. Sin acceso a p\xE1ginas ni red.</p></footer></main>
<script src="identity.js"><\/script><script src="board.js"><\/script><script src="popup.js"><\/script></body></html>
`,Dr='*{box-sizing:border-box}body{margin:0;width:360px;max-width:100vw;min-height:320px;background:#0a1020;color:#e5eaf7;font:14px system-ui,sans-serif}main{padding:16px}header{padding-bottom:12px;border-bottom:1px solid #293650}h1{font-size:21px;margin:6px 0;overflow-wrap:anywhere}p{margin:8px 0;overflow-wrap:anywhere}.tag{color:#69d7f0;font-weight:700;font-size:11px;letter-spacing:.07em}form{display:grid;gap:7px;margin:14px 0}textarea{width:100%;background:#151e33;color:#fff;border:1px solid #526082;border-radius:8px;padding:8px;resize:vertical;font:inherit}button{background:#223550;color:#fff;border:1px solid #52759e;border-radius:6px;padding:7px;cursor:pointer;font:inherit}form button{background:#155a89}button:focus-visible,textarea:focus-visible{outline:2px solid #70ddff;outline-offset:2px}button:disabled{opacity:.5;cursor:default}#status{color:#8edbff;min-height:20px}#count{color:#a3b6d5}ul{list-style:none;padding:0;max-height:340px;overflow:auto}li{padding:9px;margin:6px 0;border:1px solid #344260;border-radius:8px;background:#111a2c;display:grid;gap:6px}li p{white-space:pre-wrap;overflow-wrap:anywhere}li[data-done="true"] p{text-decoration:line-through;color:#a8b6c8}.actions{display:flex;gap:5px;flex-wrap:wrap}footer{display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid #293650;padding-top:12px}footer p{font-size:12px;color:#a8b6c8;width:100%}',Fr=`"use strict";
const B=globalThis.UIEP_BOARD, identity=globalThis.UIEP_IDENTITY;
const storage=(globalThis.browser || globalThis.chrome)?.storage?.local;
const key="uiep-local-board-v1";
const el=id=>document.getElementById(id);
let board={version:1,items:[]}, busy=true, loaded=false;
const status=message=>{el("status").textContent=message;};
function button(label,fn) {const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=busy||!loaded;b.addEventListener("click",fn);return b;}
function updateControls(){for(const b of document.querySelectorAll("button"))b.disabled=busy||!loaded;el("new").disabled=busy||!loaded;}
function render(){
  el("count").textContent=board.items.filter(x=>x.done).length+" completadas \xB7 "+board.items.length+" / "+B.LIMIT;
  el("items").replaceChildren();
  for(const item of board.items){
    const li=document.createElement("li");li.dataset.done=String(item.done);
    const p=document.createElement("p");p.textContent=item.text;li.append(p);
    const actions=document.createElement("div");actions.className="actions";
    actions.append(button(item.done?"Reabrir":"Completar",()=>change(current=>B.toggle(current,item.id))),
      button("Editar",()=>{const value=window.prompt("Editar tarea",item.text);if(value!==null)change(current=>B.edit(current,item.id,value));}),
      button("Borrar",()=>{if(window.confirm("\xBFBorrar esta tarea?"))change(current=>B.remove(current,item.id));}));
    li.append(actions);el("items").append(li);
  }
  updateControls();
}
async function change(mutator){
  if(busy||!loaded)return false;busy=true;updateControls();
  try{
    // Re-read storage before action; do not overwrite a stale snapshot blindly.
    const raw=(await storage.get(key))[key];
    const current=raw===undefined?{version:1,items:[]}:B.validate(raw);
    const next=mutator(current);await storage.set({[key]:next});
    board=next;status("Guardado localmente.");return true;
  }catch(error){status(error?.message||"No se pudo guardar.");return false;}
  finally{busy=false;render();}
}
el("title").textContent=identity.name;el("subtitle").textContent="Tablero personal generado desde "+identity.source;
el("create").addEventListener("submit",event=>{event.preventDefault();const input=el("new");if(!busy&&loaded){const value=input.value;change(current=>{const next=B.add(current,crypto.randomUUID(),value);return next;}).then(saved=>{if(saved)input.value="";});}});
el("export").addEventListener("click",()=>{
  if(!loaded||busy)return;
  const blob=new Blob([JSON.stringify(board,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download="uiep-tablero.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  status("Exportaci\xF3n local solicitada.");
});
el("import").addEventListener("click",()=>el("file").click());
el("file").addEventListener("change",async()=>{
  const file=el("file").files?.[0];el("file").value="";
  if(!file||busy||!loaded)return;
  if(file.size>B.FILE_LIMIT){status("Archivo demasiado grande.");return;}
  try{const content=await file.text();await change(current=>B.merge(current,content));}catch(error){status(error?.message||"No se pudo importar.");}
});
(async()=>{try{if(!storage)throw new Error("Abre esta p\xE1gina como extensi\xF3n instalada temporalmente, no como archivo HTML.");const raw=(await storage.get(key))[key];if(raw!==undefined)board=B.validate(raw);loaded=true;status("Listo.");}catch(error){status(error?.message||"No se pudo leer el almacenamiento.");}finally{busy=false;render();}})();
`,Br=`"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const B=require("../chromium/board.js");
test("CRUD, merge and strict validation",()=>{
 const empty={version:1,items:[]},one=B.add(empty,"a","<img src=x onerror=alert(1)>"),two=B.toggle(one,"a");
 assert.equal(one.items[0].done,false);assert.equal(two.items[0].done,true);
 const edited=B.edit(two,"a","edited");assert.equal(edited.items[0].text,"edited");
 assert.equal(B.remove(edited,"a").items.length,0);
 assert.deepEqual(B.merge(edited,JSON.stringify(edited)),edited);
 assert.throws(()=>B.merge(edited,JSON.stringify(one)),/conflicto/);
 assert.throws(()=>B.validate({version:1,items:[one.items[0],one.items[0]]}),/duplicada/);
 assert.throws(()=>B.validate({version:1,items:[{id:12,text:"x",done:false}]}),/inv\xE1lida/);
 assert.throws(()=>B.add(empty,"x","x".repeat(401)),/400/);
 assert.throws(()=>B.merge(empty,"x".repeat(B.FILE_LIMIT+1)),/grande/);
 assert.throws(()=>B.validate({version:1,items:Array(81).fill({id:"a",text:"x",done:false})}),/Formato/);
});
test("both manifests only request local storage and files exist",()=>{
 for(const browser of ["chromium","firefox"]){
  const dir=path.join(__dirname,"..",browser),manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json")));
  assert.equal(manifest.manifest_version,3);assert.deepEqual(manifest.permissions,["storage"]);
  for(const forbidden of ["host_permissions","content_scripts","background","optional_permissions","web_accessible_resources"])assert.equal(manifest[forbidden],undefined);
  assert.equal(manifest.action.default_popup,"popup.html");
  for(const file of ["popup.html","popup.css","board.js","popup.js","identity.js"])assert.ok(fs.existsSync(path.join(dir,file)));
  assert.match(manifest.content_security_policy.extension_pages,/connect-src 'none'/);
 }
 const firefox=JSON.parse(fs.readFileSync(path.join(__dirname,"../firefox/manifest.json")));
 assert.deepEqual(firefox.browser_specific_settings.gecko.data_collection_permissions.required,["none"]);
});
`;function Wr(t,e){let n=R(t);if(!n.ok||n.spec.kind!=="Application")return{ok:!1,errors:{applicationId:["Application inv\xE1lida"]}};let a=e.split(".");return a.length!==3||a.some(s=>!/^(?:0|[1-9]\d{0,4})$/.test(s)||Number(s)>65535)||a.every(s=>s==="0")?{ok:!1,errors:{version:["MV3 requiere tres enteros can\xF3nicos entre 0 y 65535, no todos cero"]}}:{ok:!0,application:n.spec}}function Jr(t,e){let a={manifest_version:3,name:[..."UIEP \xB7 "+t.metadata.name].slice(0,75).join(""),version:e,description:"Tablero personal de tareas y notas. Solo almacenamiento local, sin acceso a p\xE1ginas.",permissions:["storage"],action:{default_popup:"popup.html"},content_security_policy:{extension_pages:"script-src 'self'; object-src 'none'; connect-src 'none'"}},s="globalThis.UIEP_IDENTITY=Object.freeze("+JSON.stringify({name:t.metadata.name,source:t.metadata.id+"@"+t.metadata.version})+`);
`,o={"package.json":JSON.stringify({name:"uiep-extension-"+t.metadata.id,version:e,private:!0,engines:{node:">=20"},scripts:{build:"node --check chromium/board.js && node --check chromium/popup.js && node --check chromium/identity.js && node --check firefox/board.js && node --check firefox/popup.js && node --check firefox/identity.js",test:"node --test test/extension.test.js"}},null,2)+`
`,"test/extension.test.js":Br,"README.md":`# UIEP Browser Extension \xB7 tablero local

Generado desde `+t.metadata.id+"@"+t.metadata.version+`. La Application aporta identidad y referencia; sus m\xF3dulos, l\xF3gica, agentes y variables no se traducen. Este target genera un tablero fijo, funcional y acotado.

No requiere dependencias: Node >=20, npm run build; npm test. En Chromium (modo desarrollador, Cargar descomprimida) seleccionar chromium/. En Firefox usar about:debugging \u2192 Este Firefox \u2192 Cargar complemento temporal \u2192 firefox/manifest.json. No se publica ni firma, Firefox se valida est\xE1ticamente salvo prueba espec\xEDfica de runtime. Safari no est\xE1 soportado.

Abre el icono para crear, editar, completar, reabrir, borrar (confirmaci\xF3n), exportar JSON o importar por fusi\xF3n. Conflictos de IDs rechazan el fichero entero; entradas id\xE9nticas se conservan. L\xEDmite de 80 tareas, 400 caracteres por tarea, 128000 bytes por importaci\xF3n. Los datos se guardan en storage.local del navegador; no se sincronizan ni salen del equipo. No hay acceso a webs, lectura de p\xE1ginas, modelos, APIs, host permissions ni servicios externos. Solo permiso storage. Manejo de una sesi\xF3n popup; edici\xF3n simult\xE1nea desde m\xFAltiples ventanas no es transaccional.

Contrato oficial MV3: https://developer.chrome.com/docs/extensions/reference/manifest y https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/action.
`};for(let i of["chromium","firefox"]){o[i+"/manifest.json"]=JSON.stringify(i==="firefox"?{...a,browser_specific_settings:{gecko:{id:"uiep-"+t.metadata.id+"@local.invalid",data_collection_permissions:{required:["none"]}}}}:a,null,2)+`
`;for(let[c,l]of Object.entries({"popup.html":Zr,"popup.css":Dr,"board.js":Ur,"popup.js":Fr,"identity.js":s}))o[i+"/"+c]=l}return o}var La={agent:"Agent",workflow:"Workflow","knowledge-base":"KnowledgeBase","tool-collection":"ToolCollection",evaluation:"EvaluationDataset","rag-system":"RagSystem","multi-agent-system":"MultiAgentSystem","mcp-server":"McpServerManifest","prompt-system":"PromptSystem","skill-pack":"SkillPack",framework:"Framework",harness:"Harness",application:"Application","agentic-app":"AgenticApp","api-platform":"ApiPlatform",saas:"Saas","source-project":"SourceProject"},Hr=t=>t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,63),vt=t=>t===null||typeof t!="object"?JSON.stringify(t)??"null":Array.isArray(t)?"["+t.map(vt).join(",")+"]":"{"+Object.keys(t).sort().map(e=>JSON.stringify(e)+":"+vt(t[e])).join(",")+"}",Kr=async t=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t))),e=>e.toString(16).padStart(2,"0")).join(""),P=(t,e)=>{if(!t)throw Error(e);return t},Oe=(t,e,n,a)=>{let s=t.filter(o=>o.kind===e&&o.metadata.id===n&&(!a||o.metadata.version===a));return P(s.length===1&&s[0],`Registra una versi\xF3n inequ\xEDvoca de ${e}/${n}${a?"@"+a:""} en esta sesi\xF3n.`)},za=(t,e,n)=>({id:t,name:e,version:n,description:"Contrato declarativo UIEP creado localmente; ejecuci\xF3n externa no comprobada."}),Gr=(t,e)=>{P(new Set(t.map(a=>a[e])).size===t.length,"M\xF3dulos duplicados.");let n=Be(t.map(a=>({ref:a[e],dependencies:(a.dependencies??[]).map(s=>({ref:s}))})));P(n.ok,"Ciclo o dependencia de m\xF3dulo inv\xE1lida.")},He=(t,e)=>{let n=new Set(t.externalToolIds??[]);P(e.every(a=>n.has(a)),"Declara expl\xEDcitamente cada herramienta externa en externalToolIds; no hay ToolRegistry ni verificaci\xF3n de conexi\xF3n.")};function Xr(t,e,n="api-contract"){let a=I=>e.filter(p=>p.kind===I).at(-1),s=I=>{let p=a(I);return p&&{kind:I,id:p.metadata.id,version:p.metadata.version,name:p.metadata.name}},o=s("Agent"),i=s("ApiPlatform"),c=s("Application"),l=a("Workflow"),d=a("KnowledgeBase"),h={kind:"Tool",id:"external-text-tool",version:"1.0.0",name:"Herramienta externa declarada"},v={workflow:o,"rag-system":o,harness:o,framework:o,application:i,"agentic-app":o,saas:c,"source-project":n==="browser-extension"?c:i,"tool-collection":h,"mcp-server":h}[t],x=Sr(t,v,n==="browser-extension");if(t==="multi-agent-system"){if(!l)return null;let I=[...new Set(l.spec.nodes.filter(p=>p.type==="agent").map(p=>p.agentSpecId))];if(I.length<2)return null;x={name:"Equipo de revisi\xF3n",coordinationWorkflowId:l.metadata.id,members:I.map(p=>({agent:p,role:"especialista"})),style:"pipeline",sharedMemory:!1}}if((t==="tool-collection"||t==="mcp-server")&&(x.externalToolIds=[h.id]),t==="agent"&&(x.profile="external-model-profile"),t==="rag-system"&&x&&d&&(x.bindings=[{agent:o.id,sourceIds:d.spec.sources.map(I=>I.sourceId)}]),t==="api-platform"&&(x.auth="none"),!x)return null;if(v&&["framework","application","saas"].includes(t)){let I=t==="framework"?x.components[0].ref:x.modules[0].componentRef;I.version=v.version}return{...x,id:x.id??{"skill-pack":"pack-de-revision","prompt-system":"prompts-de-revision"}[t]??"public-"+t,version:x.version??"1.0.0"}}async function Yr(t,e,n){try{P(e&&typeof e=="object"&&!Array.isArray(e),"Entrada JSON de tipo objeto requerida.");let a=e.id??e.serverId??Hr(e.name??""),s=e.version??"1.0.0",o=e.name??a;P(b.safeParse(a).success&&T.safeParse(s).success,"Identidad o versi\xF3n inv\xE1lidas.");let i=[],c,l=p=>Oe(n,"Agent",p),d=p=>{let y=Oe(n,p.kind,p.id,p.version);return{...p,version:y.metadata.version}},h=n.filter(p=>p.kind==="KnowledgeBase").flatMap(p=>p.spec.sources.map(y=>y.sourceId)),v=p=>P(p.every(y=>h.includes(y)),"Fuente inexistente: registra KnowledgeBase primero.");switch(t){case"agent":He(e,(e.tools??[]).map(p=>p.id)),c={identity:{role:e.role,objective:e.objective},model:{profile:e.profile??"external-model-profile"},instructions:{system:e.system},tools:e.tools??[],memory:e.memory??{enabled:!1,strategy:"none"},orchestration:{mode:"single-agent",maxIterations:e.maxIterations??4},security:{approvalRequired:e.approvalRequired??[]},evaluation:{}};break;case"workflow":{let p=e.steps.map((y,A)=>(l(y.agent),{id:y.id??"paso-"+(A+1),type:"agent",agentSpecId:y.agent,input:y.input??(A===0?"{{input}}":"{{prev}}"),retries:y.retries??0}));for(let y of e.branches??[]){let A=p.findIndex(N=>N.id===y.after);P(A>=0,"Paso de rama inexistente"),p.splice(A+1,0,{id:y.after+"-ramificar",type:"condition",input:"{{"+y.after+"}}",check:{op:y.op,value:y.value??"",caseSensitive:y.caseSensitive??!1},then:y.then,else:y.else})}c={start:p[0]?.id,nodes:p};break}case"multi-agent-system":{let p=Oe(n,"Workflow",e.coordinationWorkflowId),y=e.members.map(V=>(l(V.agent),{agentSpecId:V.agent,role:V.role,responsibilities:V.responsibilities})),A=new Set(y.map(V=>V.agentSpecId)),N=new Set(p.spec.nodes.filter(V=>V.type==="agent").map(V=>V.agentSpecId));P(A.size>=2&&A.size===y.length&&A.size===N.size&&[...A].every(V=>N.has(V)),"Crea un workflow con dos o m\xE1s agentes distintos y miembros coincidentes."),c={coordinationWorkflowId:p.metadata.id,style:e.style??"pipeline",members:y,sharedMemory:e.sharedMemory??!1};break}case"knowledge-base":{P(Array.isArray(e.sources)&&e.sources.length>0&&e.sources.length<=16,"Introduce 1\u201316 documentos expl\xEDcitos.");let p=[];for(let y of e.sources){P(typeof y.text=="string"&&y.text.length>0&&y.text.length<=1e5,"Texto local no vac\xEDo de hasta 100.000 caracteres.");let A="doc-"+(await Kr(y.title+`
`+y.text)).slice(0,32);p.push({sourceId:A,title:y.title}),i.push({path:"documents/"+A+".txt",content:y.text})}P(new Set(p.map(y=>y.sourceId)).size===p.length,"Documentos duplicados."),c={sources:p,bindings:(e.bindings??[]).map(y=>(l(y.agent),{agentSpecId:y.agent,sourceIds:y.sourceTitles.map(A=>{let N=p.filter(V=>V.title===A);return P(N.length===1&&N[0],"T\xEDtulo de fuente ambiguo o inexistente").sourceId})})),notes:e.notes};break}case"rag-system":P(e.agents?.length,"Selecciona agentes locales."),e.agents.forEach(l),c={bindings:(e.bindings??[]).map(p=>(l(p.agent),P(e.agents.includes(p.agent),"Agente no seleccionado."),v(p.sourceIds),{agentSpecId:p.agent,sourceIds:p.sourceIds})),retrieval:{minScore:e.minScore??.7,topK:e.topK??4},citations:{format:e.citationsFormat??"[n]"},evaluation:e.thresholds?{thresholds:e.thresholds}:void 0};break;case"tool-collection":He(e,e.tools.map(p=>p.toolId)),P(new Set(e.tools.map(p=>p.toolId)).size===e.tools.length,"Herramientas duplicadas."),c={tools:e.tools,notes:e.notes};break;case"mcp-server":He(e,e.tools),c={serverId:e.serverId??a,transport:"http-json-rpc",tools:e.tools.map(p=>({name:Hr(p),sourceToolId:p,exposed:!0})),prompts:e.prompts??[],resources:e.resources??[],notes:"Herramientas externas declaradas; sin conexi\xF3n ni credenciales."};break;case"evaluation":c={cases:e.cases.map((p,y)=>({...p,id:"caso-"+(y+1)})),metrics:["recall","precision","mrr"],thresholds:e.thresholds??{}};break;case"harness":P(e.targets?.length,"Selecciona agente objetivo."),e.targets.forEach(l),He(e,e.allowedTools??[]),c={targetRefs:e.targets,allowedTools:e.allowedTools??[],limits:e.limits??{},fixtures:e.fixtures??[],offlineChecks:e.offlineChecks,testCases:(e.testCases??[]).map((p,y)=>({id:"caja-"+(y+1),datasetRef:p.dataset?Oe(n,"EvaluationDataset",p.dataset).metadata.id:void 0}))};break;case"framework":{let p=y=>y.map(A=>{let N=d(A.ref);return{...A,ref:N,registeredVersion:N.version}});Gr(e.modules??[],"id"),c={description:e.description,conventions:e.conventions,components:p(e.components),extensionPoints:e.extensionPoints??[],modules:(e.modules??[]).map(y=>({...y,components:p(y.components)}))};break}case"api-platform":e.endpoints.forEach(p=>{p.agentBinding&&l(p.agentBinding)}),c={title:o,description:e.description,auth:{type:e.auth??"console-session",...e.auth==="console-session"?{csrfHeader:"x-uiep-console"}:{}},endpoints:e.endpoints};break;case"application":case"saas":{let p=e.modules.map(y=>({...y,componentRef:y.componentRef?d(y.componentRef):void 0,dependencies:y.dependencies??[]}));Gr(p,"ref"),P(p.every(y=>y.dependencies.every(A=>p.some(N=>N.ref===A))),"Dependencia de m\xF3dulo inexistente."),c={entryModule:e.entryModule,modules:p,description:e.description,config:{envVarNames:e.envVarNames??[],...t==="application"?{runtime:e.runtime??"uiep-backend"}:{}},...t==="saas"?{tenancy:{model:e.tenancy??"multi-tenant-ready",isolation:"logical",identity:"console-session",roles:e.roles??[{name:"admin",permissions:[]}]}}:{}};break}case"agentic-app":He(e,e.tools??[]),c={description:e.description,agents:e.agents.map(p=>({agentSpecId:l(p.agent).metadata.id,role:p.role})),workflows:(e.workflows??[]).map(p=>Oe(n,"Workflow",p).metadata.id),tools:e.tools??[],knowledge:e.knowledge??[],surfaces:e.surfaces,guardrails:e.guardrails??{}},v(c.knowledge.map(p=>p.sourceId));break;case"source-project":{let p=e.target==="browser-extension",y=Oe(n,p?"Application":"ApiPlatform",p?e.applicationId:e.apiId,p?e.applicationVersion:e.apiVersion),A=p?Wr(y,s):qr(y);if(!A.ok)return A;let N=p?Jr(A.application,s):$r(A.contract,s);c={from:{kind:y.kind,id:y.metadata.id,version:y.metadata.version},runtime:p?"browser-extension-mv3":"node-http",files:N,build:{steps:["npm run build","npm test",p?"Cargar extensi\xF3n local":"npm start"],note:"Proyecto de alcance fijo para uso externo; sin IA ni l\xF3gica de negocio."},contentHash:(await Kr(vt(N))).slice(0,32)};break}default:throw Error("Tipo sin generador p\xFAblico.")}let x={apiVersion:re,kind:La[t],metadata:za(a,o,s),spec:c},I=t==="agent"||t==="workflow"?mt(x):R(x);return I.ok?(e.externalToolIds?.length&&i.push({path:"external-tool-requirements.json",content:JSON.stringify({toolIds:e.externalToolIds,verified:!1,connected:!1},null,2)}),{ok:!0,document:I.spec,extraFiles:i}):I}catch(a){return{ok:!1,errors:{input:[String(a instanceof Error?a.message:a)]}}}}function Qr(t){switch(t.kind){case"McpServerManifest":return Ar(t);case"RagSystem":return Rr(t);case"Harness":return Cr(t);case"SourceProject":return Object.entries(t.spec.files).map(([e,n])=>({path:"source/"+e,content:String(n)}));default:return[]}}function qa(t){let e={};for(let n of t.issues){let a=n.path.length>0?n.path.join("."):"(ra\xEDz)";(e[a]??(e[a]=[])).push(n.message)}return e}function $a(t,e){let n=t.safeParse(e);return n.success?{ok:!0,data:n.data}:{ok:!1,status:400,errors:qa(n.error)}}function it(t){let e=t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9-]+/g,"-").replace(/-+/g,"-").replace(/^-+|-+$/g,"").slice(0,63);return e.length>=3?e:`gen-${e}`}var en=r.enum(["error","bump"]).default("error"),Ua=r.object({id:b.optional(),name:r.string().min(1).max(110),prompts:r.array(r.object({name:r.string().min(1).max(80),description:r.string().max(250).optional(),template:r.string().min(1).max(8e3),variables:r.array(r.object({name:r.string().regex(/^[a-z][a-zA-Z0-9_]{0,31}$/),type:r.enum(["string","number","boolean"]),required:r.boolean().optional(),default:r.unknown().optional()})).max(16).default([])})).min(1).max(16),compositions:r.array(r.object({id:b.optional(),steps:r.array(r.object({prompt:r.string().min(1).max(80),inputs:r.record(r.string().max(64),r.string().max(2e3)).default({})})).min(1).max(8)})).max(4).default([]),renderPolicy:st.optional(),fixtures:r.array(ot).max(50).optional(),version:T.default("1.0.0"),onConflict:en}),Za=r.object({id:b.optional(),name:r.string().min(1).max(110),skills:r.array(r.object({id:r.string().min(1).max(64),description:r.string().min(1).max(500),instructions:r.string().min(1).max(4e3),inputs:r.array(r.object({name:r.string().max(64),type:r.enum(["string","number","boolean","object"])})).max(8).default([]),outputs:r.array(r.object({name:r.string().max(64),type:r.enum(["string","number","boolean","object"])})).max(8).default([])})).min(1).max(16),compatibility:r.string().max(300).optional(),version:T.default("1.0.0"),onConflict:en});function tn(t,e,n,a,s,o,i){return{apiVersion:t,kind:e,metadata:{id:n,name:a,version:s,description:o},spec:i}}function Da(t){let e=t.prompts.map(l=>({id:it(l.name),name:l.name,...l.description===void 0?{}:{description:l.description},template:l.template,variables:l.variables.map(d=>({name:d.name,type:d.type,required:d.required??!0,...d.default===void 0?{}:{default:d.default}}))})),n=new Map(t.prompts.map((l,d)=>[l.name,e[d].id])),a=new Set;for(let l of e){if(a.has(l.id))return{ok:!1,status:400,errors:{prompts:[`nombre de prompt produce id duplicado: '${l.id}' (renombrar '${l.name}')`]}};a.add(l.id)}let s=t.compositions.map((l,d)=>({id:l.id??`composicion-${d+1}`,steps:l.steps.map(h=>{let v=n.get(h.prompt);return v?{promptId:v,inputs:h.inputs}:{promptId:null,inputs:h.inputs}})}));for(let l of s)if(l.steps.some(d=>d.promptId===null))return{ok:!1,status:400,errors:{compositions:["composici\xF3n referencia un prompt inexistente (usa un nombre declarado)"]}};let o=t.id??it(t.name);if(!b.safeParse(o).success)return{ok:!1,status:400,errors:{id:[`id derivado de '${t.name}' no es v\xE1lido`]}};let i=tn(re,"PromptSystem",o,t.name,t.version,"Sistema de prompts versionado generado por UIEP (Misi\xF3n 12).",{prompts:e,compositions:s.map(l=>({id:l.id,steps:l.steps})),...t.renderPolicy?{renderPolicy:t.renderPolicy}:{},...t.fixtures?{fixtures:t.fixtures}:{}}),c=R(i);return c.ok?{ok:!0,doc:i}:{ok:!1,status:400,errors:c.errors}}function Fa(t){let e=t.skills.map(o=>({id:it(o.id),name:o.id,description:o.description,instructions:o.instructions,inputs:o.inputs,outputs:o.outputs,dependencies:[]})),n=new Set;for(let o of e){if(n.has(o.id))return{ok:!1,status:400,errors:{skills:[`skill duplicada: '${o.id}'`]}};n.add(o.id)}let a=t.id??it(t.name);return b.safeParse(a).success?{ok:!0,doc:tn(re,"SkillPack",a,t.name,t.version,"Pack de skills versionadas (instrucciones + contratos de E/S).",{skills:e,...t.compatibility===void 0?{}:{compatibility:{notes:t.compatibility}}})}:{ok:!1,status:400,errors:{id:[`id derivado de '${t.name}' no es v\xE1lido`]}}}var Ba=[{type:"agent",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (/generate) + design-engine (/api/generate)",execution:"agent-runtime",validation:"zod + estructura"}},{type:"workflow",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (/generate) + blueprint-installer",execution:"workflow-engine",validation:"zod + DAG"}},{type:"knowledge-base",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (/generate) + blueprint-installer",execution:"ingesta + retrieval",validation:"gate RAG"}},{type:"tool-collection",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (solo tools registradas)",execution:"tool-registry (deny-by-default)",validation:"zod"}},{type:"evaluation",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (dataset corpus v1)",execution:"execution-orchestrator \u2192 sandbox (dataset)",validation:"gate RAG (Recall/Precision/MRR)"},notes:"ejecuci\xF3n aislada con agente objetivo y sandbox configurado; no hay fallback al host"},{type:"rag-system",portableExport:"lexical-cli",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (bindings + umbral declarado)",validation:"gate RAG"},notes:"runtime nativo sem\xE1ntico conserva umbral efectivo; ZIP a\xF1ade recuperaci\xF3n l\xE9xica offline externa sobre archivos expl\xEDcitos, sin LLM ni vectores"},{type:"multi-agent-system",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (workflow de coordinaci\xF3n real)",execution:"workflow-engine",validation:"zod + DAG"}},{type:"mcp-server",portableExport:"mcp-stdio",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (manifiesto)"},notes:"ZIP con adaptador MCP stdio ejecutable externamente (requiere endpoint/token UIEP); tools filtradas por ambas listas, prompts est\xE1ticos; sin runtime ni despliegue autom\xE1tico dentro de UIEP"},{type:"prompt-system",portableExport:"prompt-renderer",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator"},notes:"ZIP con render tipado, composici\xF3n de texto y fixtures/pol\xEDticas literales offline; no invoca ni eval\xFAa modelos, sin runtime propio dentro de UIEP"},{type:"skill-pack",portableExport:"agent-skill",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator"},notes:"ZIP con SKILL.md portable y contrato de E/S; requiere cliente Agent Skills, sin instalaci\xF3n ni permisos autom\xE1ticos"},{type:"framework",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (composici\xF3n de componentes existentes)"},notes:"M13: m\xF3dulos reutilizables con dependencias verificadas"},{type:"harness",portableExport:"output-harness",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator",execution:"execution-orchestrator \u2192 sandbox (harness)",validation:"zod + referencias + Quality Engine"},notes:"fixtures nativas contra agente objetivo con sandbox; ZIP separado para comprobar outputs capturados mediante offlineChecks, sin IA ni autorizaci\xF3n de acciones"},{type:"application",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (m\xF3dulos verificados + config sin valores + entrypoint)"},notes:"genera estructura con referencias reales; solo los componentes registrados se ejecutan en sus runtimes, no hay runtime para el paquete Application"},{type:"agentic-app",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (componentes ejecutables)",execution:"execution-orchestrator \u2192 sandbox (agentic-app); Deployment Engine",validation:"zod + referencias + Quality Engine"},notes:"ejecuci\xF3n del paquete declarativo y despliegue al sandbox; no incluye publicaci\xF3n p\xFAblica"},{type:"api-platform",capabilities:{schema:!0,generator:!0,execution:!0,validation:!0},via:{generator:"engineering-generator (contratos tipados + OpenAPI-like)",execution:"execution-orchestrator \u2192 sandbox (api-request); Deployment Engine",validation:"zod + referencias + Quality Engine"},notes:"invocaci\xF3n de endpoints declarativos aislados; no publica servidores arbitrarios en Internet"},{type:"saas",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (m\xF3dulos, roles/tenancy declarados)"},notes:"IAM de plataforma tiene aislamiento l\xF3gico; el artefacto SaaS no dispone de runtime propio ni provisioning/facturaci\xF3n multi-tenant"},{type:"source-project",portableExport:"contract-lab",capabilities:{schema:!0,generator:!0,execution:!1,validation:!0},via:{generator:"engineering-generator (API Contract Lab desde ApiPlatform o tablero MV3 desde Application)",validation:"zod + referencia de ApiPlatform/Application"},notes:"exporta API Contract Lab Node o extensi\xF3n MV3 local de tareas/notas; sin dependencias, no traduce m\xF3dulos arbitrarios ni ejecuta c\xF3digo generado en UIEP"},{type:"enterprise-architecture",capabilities:{schema:!0,generator:!1,execution:!1,validation:!1}},{type:"infrastructure-stack",capabilities:{schema:!0,generator:!1,execution:!1,validation:!1}},{type:"deployment-architecture",capabilities:{schema:!0,generator:!1,execution:!1,validation:!1}}],yi=Ba.map(({type:t,capabilities:e,portableExport:n,notes:a})=>({type:t,capabilities:e,portableExport:n,notes:a,publicGenerator:e.generator||Je.includes(t),publicProject:Je.includes(t)})),vi=(t,e=[],n="api-contract")=>Je.includes(t)?jr(t):Xr(t,e,n);async function bi(t,e,n=[]){if(Je.includes(t))return Ir(t,e);if(!["skill-pack","prompt-system"].includes(t))return Yr(t,e,n);let a=t==="skill-pack"?Za:t==="prompt-system"?Ua:null;if(!a)return{ok:!1,errors:{type:["Tipo no habilitado en este laboratorio p\xFAblico."]}};let s=$a(a,e);if(!s.ok)return s;let o=t==="skill-pack"?Fa(s.data):Da(s.data);if(!o.ok)return o;let i=R(o.doc);return i.ok?{ok:!0,document:i.spec}:i}function ki(t){return t.kind==="SkillPack"?br(t):t.kind==="PromptSystem"?wr(t):Qr(t)}export{Ba as ARTIFACT_CATALOG,yt as DraftRevision,yi as catalog,ki as portableFiles,vi as preset,Be as topoSortDraft,bi as validate};
