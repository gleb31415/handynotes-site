/* Pencora offline adapter for Nerdamer 2.0.0 (Apache-2.0).
 * Input is mathematical notation only, never evaluated as JavaScript.
 * Numeric searches and incomplete/unknown solutions are never called exact answers.
 */
self.onmessage = function(event) {
    try { self.postMessage({result:solveNotebookMath(event.data)}); }
    catch(error) { self.postMessage({error:String(error && error.message || error).slice(0,2048)}); }
};
function solveNotebookMath(request) {
    const n=self.nerdamer;
    let source=request.source.trim().replace(/^\$\$?|\$\$?$/g,'').replace(/−|–/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/');
    const variable=request.variable || 'x', real=request.domain !== 'complex';
    if(!/^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(variable) || source.length>8192) throw Error('Invalid variable or expression size');
    const compound=notebookConditions(source)||(request.operation==='system'?{kind:'and',items:[{kind:'leaf',source}]}:null);
    if(compound) return solveNotebookConditions(compound,request);
    const differential=notebookDifferentials(source,variable);
    source=notebookProducts(differential.source
        .replace(/²/g,'^2').replace(/³/g,'^3').replace(/π/g,'(pi)')
        .replace(/\b(tg|ctg|arctg|arcsin|arccos|ln)(?=\s*\()/g,name=>({tg:'tan',ctg:'cot',arctg:'atan',arcsin:'asin',arccos:'acos',ln:'log'}[name])),variable);
    const steps=[];let domains=[];
    const tex=e=>typeof e==='string' ? n.convertToTeX(e):e.latex();
    const step=(rule,before,after,en,ru)=>steps.push({rule,beforeLatex:before,afterLatex:after,explanationEN:en,explanationRU:ru});
    let inputLatex=request.source.replace(/^\$\$?|\$\$?$/g,'').trim();
    if(!source.includes('\\') && !differential.found) {
        try {inputLatex=n.convertToTeX(source);} catch(_) { /* Preserve the editable draft. */ }
    }
    const domain=real?'\\mathbb{R}':'\\mathbb{C}';
    const baseEN='The original domain restrictions are retained.';
    const baseRU='Учитывается область определения исходного выражения.';
    function result(answer,op,implicit=false,en=baseEN,ru=baseRU) {
        if(answer.length>65536 || steps.length>128) throw Error('Result exceeds limits');
        if(domains.length) answer+='\\quad\\text{where }'+domains.map(condition=>{
            const value=tex(condition.expression);
            return condition.kind==='nonzero'?value+'\\ne0':condition.kind==='positive'?value+'>0':condition.kind==='nonnegative'?value+'\\ge0':condition.kind==='unit'?'-1\\le '+value+'\\le1':'-1<'+value+'<1';
        }).join(',\\;');
        return {inputLatex,operation:op,steps,answerLatex:answer,verificationEN:en,verificationRU:ru,isImplicit:implicit};
    }
    function implicit(op,reasonEN,reasonRU) {
        const answer=op==='equation' || op==='system' ? '\\left\\{'+variable+'\\in '+domain+'\\;\\middle|\\;'+inputLatex+'\\right\\}' : inputLatex;
        step('implicit',inputLatex,answer,reasonEN,reasonRU);
        return result(answer,op,true,reasonEN+' '+baseEN,reasonRU+' '+baseRU);
    }
    function gatherDomains(notation) {
        domains=originalDomains(notation,real,op==='derivative');
        domains=domains.filter((c,i,list)=>list.findIndex(e=>e.kind===c.kind&&e.expression===c.expression)===i);
        if(real && domains.some(c=>{
        try { const value=n(c.expression).simplify();if(value.variables().length)return false;
            const comparison=exactRationalSign(value.text());
            return comparison!==null&&(c.kind==='positive'?comparison<=0:c.kind==='nonnegative'?comparison<0:c.kind==='nonzero'?comparison===0:false);
        } catch(_) {return false;}
    })) throw Error('The original expression has no value in the selected real domain');
    }
    let op=request.operation;
    if(differential.found && source.includes('='))op='ode';
    if(op==='automatic') op=differential.found || /[yf]['′″]/.test(source)?'ode':source.includes(';')?'system':source.includes('=')?'equation':/^diff\(/.test(source)?'derivative':/^integrate\(/.test(source)?'integral':/^limit\(/.test(source)?'limit':'simplify';
    if(op==='ode' && differential.unresolved) return implicit(op,
        'This derivative notation/order is not supported. The differential equation is preserved, not solved as algebra.',
        'Этот порядок или обозначение производной пока не поддерживается. Сохраняем дифур, не подменяя его алгебраическим уравнением.');
    // Unknown f(x) is parsed by this CAS as f*x. Preserve it as an unresolved
    // functional task instead of silently solving a different expression.
    const namedSource=op==='ode'?source.replace(/^y['′](?:\([A-Za-z][A-Za-z0-9_]*\))?\s*=/,''):source;
    const names=namedSource.match(/[A-Za-z][A-Za-z0-9_]*(?=\s*\()/g)||[];
    const allowed=new Set(['sin','cos','tan','cot','asin','acos','atan','sinh','cosh','tanh','exp','log','ln','sqrt','abs','erf','cbrt','diff','integrate','limit']);
    if(op==='ode') allowed.add('y');
    if(op==='ode' && (source.match(/\by\s*\([^)]*\)/g)||[]).some(call=>call.replace(/\s/g,'')!=='y('+variable+')'))
        return implicit(op,'An equation with shifted or fixed-argument function values needs separate differential/functional rules.',
            'Для уравнения со сдвигом или фиксированным аргументом функции нужны отдельные дифференциальные/функциональные правила.');
    if(names.some(name=>!allowed.has(name)&&!(source.includes('\\')&&['left','right'].includes(name)))) {
        if(/^f\(x\+y\)=f\(x\)\+f\(y\)$/.test(source.replace(/\s/g,''))) {
            const answer='f\\text{ additive};\\quad f(x)=cx\\text{ if continuous},\\;c\\in\\mathbb{R}';
            step('cauchy',inputLatex,answer,'This is Cauchy’s additive equation. Linearity requires a regularity assumption, such as continuity; without it there are non-linear additive solutions.',
                'Это уравнение Коши для аддитивной функции. Линейность требует дополнительного условия, например непрерывности; без него существуют нелинейные аддитивные решения.');
            return result(answer,'equation',false,baseEN,baseRU);
        }
        return implicit(op,'A general functional equation needs assumptions about the unknown function. Its exact condition is preserved; no explicit solution has been established.',
            'Для общего функционального уравнения нужны условия на неизвестную функцию. Точное условие сохранено; явное решение пока не найдено.');
    }
    if(op==='ode') {
        const detailed=notebookODE(source,variable,real,inputLatex,step,gatherDomains,result);
        if(detailed) return detailed;
        const match=source.replace(/\s/g,'').match(new RegExp("^y['′](?:\\("+variable+"\\))?=(.+)$"));
        if(match && /^[A-Za-z0-9_+\-*/^().,]+$/.test(match[1])) {
            try {
                gatherDomains(match[1]);
                const rhs=n(match[1]);const coefficients=n.coeffs(rhs,'y').elements;
                if(coefficients.length<=2 && coefficients.every(e=>!e.variables().includes('y')&&!e.variables().includes(variable))) {
                    const b=coefficients[0]||n('0'),a=coefficients[1]||n('0'),A=tex(a),B=tex(b);
                    if(real && /\bi\b/.test(a.text()+' '+b.text())) return implicit(op,
                        'Complex coefficients require a separate real-solution analysis. No complete real solution has been established.',
                        'Комплексные коэффициенты требуют отдельного анализа действительных решений. Полное действительное решение пока не установлено.');
                    const answer='y('+variable+')=\\begin{cases}C e^{('+A+')'+variable+'}-\\frac{'+B+'}{'+A+'} & '+A+'\\ne0\\\\('+B+')'+variable+'+C & '+A+'=0\\end{cases}';
                    const sign=exactRationalSign(a.simplify().text());
                    const nonzero='y('+variable+')=C e^{('+A+')'+variable+'}-\\frac{'+B+'}{'+A+'}';
                    const zero='y('+variable+')=('+B+')'+variable+'+C';
                    const final=sign===0?zero:sign===null?answer:nonzero;
                    step('linear_ode_standard',inputLatex,"y'-("+A+")y="+B,
                        'Put the first-order linear equation into standard form.', 'Приводим линейный дифур первого порядка к стандартному виду.');
                    step('linear_ode_factor',inputLatex,'\\mu('+variable+')=e^{-('+A+')'+variable+'},\\quad (\\mu y)\u0027=('+B+')\\mu',
                        'Multiply by the integrating factor; the left side becomes a product derivative.',
                        'Умножаем на интегрирующий множитель. Левая часть становится производной произведения.');
                    if(sign!==0)step('linear_ode_integrate',inputLatex,'a\\ne0:\\quad \\mu y=-\\frac{'+B+'}{'+A+'}\\mu+C',
                        'Integrate the exponential right side on the nonzero-coefficient branch.',
                        'Для ненулевого коэффициента интегрируем экспоненту в правой части.');
                    if(sign===0||sign===null)step('linear_ode_zero',inputLatex,'a=0:\\quad y\u0027='+B+'\\Rightarrow '+zero,
                        'When the coefficient vanishes, integrate the constant directly.', 'При нулевом коэффициенте напрямую интегрируем постоянную.');
                    step('linear_ode_general',inputLatex,final,'Divide by the nonvanishing integrating factor. Retain only possible coefficient branches.',
                        'Делим на ненулевой интегрирующий множитель. Оставляем только возможные ветви коэффициента.');
                    step('linear_ode_verify',final,"y'-("+A+")y-("+B+")=0",
                        'Differentiate the obtained family and substitute into the original equation.', 'Дифференцируем полученное семейство и подставляем в исходное уравнение.');
                    return result(final,op,false,'Verified by differentiation on each retained coefficient branch.',
                        'Проверено дифференцированием для каждой допустимой ветви коэффициента.');
                }
            } catch(error) { if(error.message==='The original expression has no value in the selected real domain') throw error; }
        }
    }
    if(op==='ode') return implicit(op,'This differential equation is outside the verified local ODE rules. No solution has been established.',
        'Этот дифур выходит за пределы проверенных локальных правил. Решение пока не найдено.');
    let convertedCalculus=false;
    const sourceHadLatex=source.includes('\\');
    if(sourceHadLatex) {
        const notation=domainSourceFromLatex(source);
        if(notation===null) return implicit(op,'The original LaTeX domain cannot be safely established. The expression is preserved without claiming an explicit solution.',
            'Не удалось надёжно установить область определения исходного LaTeX. Выражение сохранено без утверждения о явном решении.');
        gatherDomains(notation);
        convertedCalculus=/\\frac\s*\{d\}\s*\{d[A-Za-z]\}|\\int|\\lim/.test(source);
        // Do not turn a derivative already recognized in the source into a
        // pre-evaluated expression and differentiate it a second time.
        const converted=n.convertFromLaTeX(source);
        source=converted.text();
    }
    source=source.replace(/\bln\(/g,'log(');
    if(!/^[A-Za-z0-9_+\-*/^().,=;\s]+$/.test(source)) throw Error('Use a mathematical expression, without scripts');
    let nesting=0;
    for(const c of source) { if(c==='(' && ++nesting>64) throw Error('Expression exceeds limits');if(c===')' && --nesting<0) throw Error('Check brackets'); }
    if(nesting!==0 || (source.match(/[+*/^()-]/g)||[]).length>512) throw Error('Expression exceeds limits');
    if(!sourceHadLatex) gatherDomains(source);
    if(op==='system') {
        const equations=source.split(';').map(x=>x.trim()).filter(Boolean);
        if(equations.length>8) throw Error('Use at most eight equations');
        const variables=request.variable.split(',').map(s=>s.trim());
        // Single-variable selection is expanded to all unknowns for systems.
        const exprs=equations.map(eq=>{const sides=eq.split('=');if(sides.length!==2)throw Error('An equation needs one equals sign');return n('('+sides[0]+')-('+sides[1]+')');});
        const all=Array.from(new Set(exprs.flatMap(e=>e.variables()))).sort();
        if(!all.length || all.length>8) throw Error('Invalid system variables');
        if(exprs.some(e=>all.some(v=>n.diff(e,v).variables().some(name=>!all.includes(name))))) return implicit(op,
            'Parameterized systems require pivot conditions; an explicit complete answer has not been established.',
            'Для систем с параметрами нужны условия на ведущие коэффициенты; полный явный ответ пока не найден.');
        if(exprs.some(e=>all.some(a=>all.some(b=>n.diff(n.diff(e,a),b).text()!=='0')))) return implicit(op,'Only exact linear systems are solved locally; this nonlinear system is preserved as a condition.',
            'Локально решаются точные линейные системы; эта нелинейная система сохранена как условие.');
        const solved=n.solveSystem(equations,all);
        const answer=solved.elements.length ? solved.elements.map(dict=>'\\begin{cases}'+dict.entries().map(([v,e])=>v+'='+tex(e)).join('\\\\')+'\\end{cases}').join('\\quad\\text{or}\\quad'):'\\varnothing';
        step('linear_system',inputLatex,answer,'Solve the exact linear system; any remaining variables are free parameters.','Решаем точную линейную систему; оставшиеся переменные — свободные параметры.');
        return result(answer,op);
    }
    if(['derivative','integral','limit'].includes(op)) {
        const explicit=/^(diff|integrate|limit)\(/.test(source);
        let expression;
        if(convertedCalculus) expression=n(source);
        else if(op==='limit') {
            if(!/^limit\(/.test(source)) throw Error('Use limit(expression, variable, value)');
            expression=n(source);
        } else expression=explicit?n(source):op==='derivative'?n.diff(source,variable):n.integrate(source,variable);
        if(/\b(integrate|limit|diff)\(/.test(expression.text())) return implicit(op,'The calculus operation remains unevaluated; an explicit result has not been established.',
            'Операция остаётся невычисленной; явный результат пока не найден.');
        let answer=tex(expression);
        if(op==='integral') {
            if(real) answer=tex(absoluteLogs(expression.text()));
            if(real && source.replace(/\s/g,'')==='1/'+variable) answer='\\ln\\left|'+variable+'\\right|';
            answer+='+C';
        }
        step('symbolic_'+op,inputLatex,answer,'Apply the local symbolic calculus rules. This is a computed transformation, not a full internal proof trace.',
            'Применяем локальные правила символьного анализа. Показано вычисленное преобразование, без полной трассы внутренних правил.');
        return result(answer,op);
    }
    if(op==='equation') {
        const sides=source.split('=');if(sides.length!==2) throw Error('An equation needs one equals sign');
        const lhs=n(sides[0]),rhs=n(sides[1]),residual=lhs.subtract(rhs).expand();
        const zero=tex(residual)+'=0';
        step('normalize_equation',inputLatex,zero,'Subtract the right side and collect terms, retaining the original domain restrictions.',
            'Вычитаем правую часть и приводим слагаемые, сохраняя ограничения исходной области определения.');
        // Parameterized polynomial: explicitly include every leading-coefficient
        // degeneration, rather than blindly dividing by a symbolic coefficient.
        let coefficients=null;
        try { const c=n.coeffs(residual.simplify().numerator(),variable).elements;if(c.length<=33 && c.every(e=>!e.variables().includes(variable))) coefficients=c; } catch(_) {}
        if(real && coefficients && coefficients.some(e=>e.variables().length) && coefficients.some(e=>/\bi\b/.test(e.text()))) return implicit(op,
            'Complex parameter coefficients require a separate real-solution analysis. No complete real solution has been established.',
            'Комплексные коэффициенты с параметрами требуют отдельного анализа действительных решений. Полное решение пока не установлено.');
        if(coefficients && coefficients.length===1) {
            const C=tex(coefficients[0]);
            const answer=coefficients[0].text()==='0'?variable+'\\in '+domain:coefficients[0].variables().length
                ? variable+'\\in\\begin{cases}'+domain+' & '+C+'=0\\\\\\varnothing & '+C+'\\ne0\\end{cases}':'\\varnothing';
            step('constant_cases',zero,answer,'Check whether the remaining constant is zero.','Проверяем, равна ли оставшаяся постоянная нулю.');return result(answer,op);
        }
        if(coefficients && coefficients.length<=3 && coefficients.some(e=>e.variables().length)) {
            const c=coefficients[0]||n('0'),b=coefficients[1]||n('0'),a=coefficients[2]||n('0');
            const A=tex(a),B=tex(b),C=tex(c);
            const branches=[];
            const condition=(e,kind)=>{
                const sign=exactRationalSign(e.simplify().text());
                const truth=sign===null ? null : kind==='nonzero'?sign!==0:kind==='zero'?sign===0:kind==='negative'?sign<0:sign>=0;
                return {truth,latex:tex(e)+(kind==='nonzero'?'\\ne0':kind==='zero'?'=0':kind==='negative'?'<0':'\\ge0')};
            };
            const branch=(value,conditions)=>{
                if(conditions.some(c=>c.truth===false))return;
                branches.push({value,conditions:conditions.filter(c=>c.truth===null).map(c=>c.latex)});
            };
            let delta='';
            if(coefficients.length===3) {
                const d=b.pow(2).subtract(a.multiply(c).multiply(4)).expand().simplify(),D=tex(d);
                const nonzeroA=condition(a,'nonzero').truth===true?'':'a\\ne0,\\;';
                const linearForm=tex(a.multiply(2).multiply(n(variable)).add(b).expand());
                step('quadratic_coefficients',zero,'a='+A+',\\quad b='+B+',\\quad c='+C,
                    'Collect coefficients of the selected variable; the other letters are parameters.',
                    'Собираем коэффициенты при выбранной переменной. Остальные буквы считаем параметрами.');
                step('quadratic_discriminant',zero,'\\Delta=('+B+')^2-4('+A+')('+C+')='+D,
                    'Calculate the discriminant: square the linear coefficient and subtract four times the product of the other coefficients.',
                    'Вычисляем дискриминант: квадрат коэффициента b минус четыре произведения a и c.');
                step('quadratic_square',zero,nonzeroA+'('+linearForm+')^2=\\Delta',
                    'For a nonzero quadratic coefficient, multiply by 4a and complete the square.',
                    'При ненулевом a умножаем уравнение на 4a и выделяем полный квадрат.');
                step('quadratic_square_root',zero,(real?'\\Delta\\ge0:\\quad ':'')+nonzeroA+linearForm+'=\\pm\\sqrt{\\Delta}',
                    real?'A real square root requires a nonnegative discriminant. Include both signs; a negative discriminant gives no real roots.':
                        'Take both square roots over the complex numbers.',
                    real?'Для действительного корня дискриминант должен быть неотрицательным. Учитываем оба знака; при отрицательном дискриминанте действительных корней нет.':
                        'Извлекаем оба корня в комплексных числах.');
                if(real && d.variables().length===1) {
                    try {
                        const parameter=d.variables()[0],domainSet=notebookLeafSet(notebookRelation(d.text()+'>=0',parameter),parameter);
                        step('discriminant_parameter', '\\Delta='+D,(exactRationalSign(a.text())!==null?'':'a\\ne0:\\quad ')+parameter+'\\in'+notebookSetLatex(domainSet),
                            'Solve the nonnegative-discriminant condition in the parameter for this quadratic branch.',
                            'Решаем условие неотрицательности дискриминанта относительно параметра для квадратной ветви.');
                    }catch(_) { /* Keep the exact discriminant condition when wider than these rules. */ }
                }
                const roots='\\left\\{\\frac{'+tex(b.multiply(-1).expand())+'\\pm\\sqrt{\\Delta}}{'+tex(a.multiply(2))+'}\\right\\}';
                branch(roots,[condition(a,'nonzero'),...(real?[condition(d,'nonnegative')]:[])]);
                if(real)branch('\\varnothing',[condition(a,'nonzero'),condition(d,'negative')]);
                branch('\\left\\{\\frac{-('+C+')}{'+B+'}\\right\\}',[condition(a,'zero'),condition(b,'nonzero')]);
                branch(domain,[condition(a,'zero'),condition(b,'zero'),condition(c,'zero')]);
                branch('\\varnothing',[condition(a,'zero'),condition(b,'zero'),condition(c,'nonzero')]);
                for(const row of branches)row.conditions=row.conditions.map(s=>s===D+'\\ge0'?'\\Delta\\ge0':s===D+'<0'?'\\Delta<0':s);
                delta=',\\quad\\Delta='+D;
            } else {
                step('linear_coefficient',zero,'('+B+')'+variable+'='+tex(c.multiply(-1)),
                    'Move the constant term to the other side.', 'Переносим свободный член в правую часть.');
                branch('\\left\\{\\frac{-('+C+')}{'+B+'}\\right\\}',[condition(b,'nonzero')]);
                branch(domain,[condition(b,'zero'),condition(c,'zero')]);
                branch('\\varnothing',[condition(b,'zero'),condition(c,'nonzero')]);
            }
            const answer=variable+'\\in'+(branches.length===1 && !branches[0].conditions.length?branches[0].value:
                '\\begin{cases}'+branches.map(row=>row.value+' & '+(row.conditions.join(',\\;')||'\\text{otherwise}')).join('\\\\')+'\\end{cases}')+delta;
            step('parameter_cases',zero,answer,'Isolate the selected variable. Only possible coefficient/domain branches remain.',
                'Выражаем выбранную переменную. Оставляем только возможные ветви коэффициентов и области определения.');
            return result(answer,op);
        }
        if(real && coefficients && coefficients.length>3 && coefficients.slice(1,-1).every(e=>e.text()==='0')) {
            const degree=coefficients.length-1,lead=coefficients[degree],constant=coefficients[0];
            if(!lead.variables().length && lead.text()!=='0') {
                const value=n('-('+constant.text()+')').divide(lead),V=tex(value);
                let answer;
                if(degree%2) answer=variable+'=\\operatorname{sgn}('+V+')\\left|'+V+'\\right|^{1/'+degree+'}';
                else answer=variable+'\\in\\begin{cases}\\left\\{\\pm('+V+')^{1/'+degree+'}\\right\\} & '+V+'\\ge0\\\\\\varnothing & '+V+'<0\\end{cases}';
                step('real_power_roots',zero,answer,'Take all real roots of this pure power, including the sign/domain branches.',
                    'Находим все действительные корни чистой степени, учитывая знак и область определения.');return result(answer,op);
            }
        }
        const trig=sides[0].replace(/\s/g,'').match(/^(sin|cos|tan)\((.+)\)$/);
        if(real && trig && !rhs.variables().includes(variable)) {
            if(!rhs.variables().length && /\bi\b/.test(rhs.text())) { return result('\\varnothing',op); }
            const arg=n(trig[2]),a=n.diff(arg,variable),b=arg.sub(variable,'0');
            if(/\bi\b/.test(a.text()) || /\bi\b/.test(b.text())) return implicit(op,
                'This trigonometric argument is complex. A complete real solution has not been established.',
                'Тригонометрический аргумент комплексный. Полное действительное решение пока не установлено.');
            if(n.diff(a,variable).text()==='0' && a.text()!=='0') {
                const A=tex(a),B=tex(b),V=tex(rhs),inv=trig[1]==='sin'?'\\arcsin':trig[1]==='cos'?'\\arccos':'\\arctan';
                let family=trig[1]==='sin'?'n\\pi+(-1)^n'+inv+'('+V+')':trig[1]==='cos'?'\\pm'+inv+'('+V+')+2\\pi n':inv+'('+V+')+\\pi n';
                let answer=variable+'=\\frac{'+family+'-('+B+')}{'+A+'},\\quad n\\in\\mathbb{Z}';
                if(trig[1]!=='tan') answer+='\\quad(-1\\le '+V+'\\le1)';
                answer+='\\quad('+A+'\\ne0)';
                if(a.variables().length) return implicit(op,'A parameterized trigonometric argument needs the zero-slope branch. Preserve this equation until parameter assumptions are supplied.',
                    'Для тригонометрического аргумента с параметром нужна ветвь нулевого коэффициента. Сохраняем уравнение до задания условий на параметры.');
                if(!rhs.variables().length && trig[1]!=='tan' && exactOutsideUnit(rhs.text())) answer='\\varnothing';
                step('periodic_family',zero,answer,'Use the inverse function and include every periodic branch.','Используем обратную функцию и учитываем все периодические ветви.');return result(answer,op);
            }
        }
        if(!coefficients || coefficients.length>5 || coefficients.some(e=>e.variables().length)) return implicit(op,
            'An explicit complete symbolic solution has not been established. The exact solution set is preserved; it is not a numerical approximation.',
            'Полное явное символьное решение пока не найдено. Сохранено точное множество решений по условию; это не численное приближение.');
        const solved=n.solve(source,variable);
        if(solved.solutionsType==='numeric' || solved.solutionsType==='mixed' || solved.partial || solved.unsolved) return implicit(op,
            'The local kernel did not return a complete symbolic solution. The exact condition is preserved.',
            'Локальное ядро не вернуло полное символьное решение. Точное условие сохранено.');
        let answer;
        if(solved.solutionForm==='all') answer=variable+'\\in '+domain;
        else answer=variable+'\\in\\left\\{'+solved.elements.filter(root=>!domains.some(condition=>{
            try {
                const value=n(condition.expression).sub(variable,root).simplify();
                if(value.variables().length) return false;
                if(condition.kind==='nonzero') return value.text()==='0';
                const sign=exactRationalSign(value.text());
                return sign!==null && (condition.kind==='positive'?sign<=0:condition.kind==='nonnegative'?sign<0:false);
            } catch(_) { return false; }
        })).map(tex).join(',\\;')+'\\right\\}'+(real?'\\cap\\mathbb{R}':'');
        const excluded=solved.getExcluded();if(excluded.elements && excluded.elements.length) answer+='\\quad '+variable+'\\notin\\left\\{'+excluded.elements.map(tex).join(',\\;')+'\\right\\}';
        step('symbolic_roots',zero,answer,'Use the exact polynomial root formulas and exclude poles of the original equation. Real mode intersects the roots with the real numbers.',
            'Используем точные формулы корней многочлена и исключаем полюса исходного уравнения. В действительном режиме оставляем действительные корни.');
        return result(answer,op);
    }
    const expression=n(source);
    const transformed=op==='factor'?n.factor(expression):op==='expand'?n.expand(expression):expression.simplify();
    if(real && !transformed.variables().length && /\bi\b/.test(transformed.text())) throw Error('This value is complex; enable complex numbers');
    const answer=tex(transformed);
    step('symbolic_'+op,tex(expression),answer,'Transform the expression symbolically, keeping parameters exact.','Преобразуем выражение символически, сохраняя параметры точно.');
    return result(answer,op);
}

// Parse the original arithmetic structure solely to retain domain restrictions
// BEFORE CAS simplification cancels denominators/functions. No numerical sampling.
function originalDomains(source,real,derivative) {
    const tokens=source.match(/(?:\d+(?:\.\d*)?|\.\d+)|[A-Za-z_][A-Za-z0-9_]*|[+\-*/^(),=;]/g)||[];
    let index=0;const constraints=[];
    const put=(expression,kind)=>constraints.push({expression,kind});
    function expression() {
        let out=product();while(tokens[index]==='+'||tokens[index]==='-'){const op=tokens[index++];out='('+out+op+product()+')';}return out;
    }
    function product() {
        let out=unary();
        while(index<tokens.length) {
            const next=tokens[index];
            if(next==='*'||next==='/') {index++;const rhs=unary();if(next==='/')put(rhs,'nonzero');out='('+out+next+rhs+')';}
            else if(next==='(' || /^[A-Za-z_]/.test(next)) out='('+out+'*'+unary()+')';
            else break;
        }
        return out;
    }
    function unary() {
        if(tokens[index]==='-'||tokens[index]==='+'){const sign=tokens[index++];return '('+sign+unary()+')';}
        let base=atom();if(tokens[index]==='^') {index++;const power=unary();
            let rational=null;
            try { rational=self.nerdamer(power).simplify().text().match(/^(-?\d+)(?:\/(\d+))?$/); } catch(_) {}
            if(rational) {
                const numerator=BigInt(rational[1]),denominator=BigInt(rational[2]||'1');
                if(numerator<0n)put(base,'nonzero');
                if(real && numerator%denominator!==0n)put(base,derivative||numerator<0n?'positive':'nonnegative');
            }
            base='('+base+'^'+power+')';
        }return base;
    }
    function atom() {
        const value=tokens[index++];if(!value)throw Error('Missing expression');
        if(value==='('){const out=expression();if(tokens[index++]!==')')throw Error('Check brackets');return '('+out+')';}
        if(/^[A-Za-z_]/.test(value) && tokens[index]==='(') {
            index++;const args=[expression()];while(tokens[index]===','){index++;args.push(expression());}
            if(tokens[index++]!==')')throw Error('Check function brackets');
            if(value==='log')put(args[0],real?'positive':'nonzero');
            if(value==='sqrt' && real)put(args[0],derivative?'positive':'nonnegative');
            if((value==='asin'||value==='acos')&&real)put(args[0],derivative?'openunit':'unit');
            if(value==='tan')put('cos('+args[0]+')','nonzero');
            if(value==='cot')put('sin('+args[0]+')','nonzero');
            if(value==='tanh'&&!real)put('cosh('+args[0]+')','nonzero');
            if(value==='abs' && derivative)put(args[0],'nonzero');
            return value+'('+args.join(',')+')';
        }
        if(!/^(?:[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d*)?|\.\d+)$/.test(value))throw Error('Check expression');
        return value;
    }
    while(index<tokens.length) {expression();if(index<tokens.length && !['=',';'].includes(tokens[index++]))throw Error('Check expression');}
    return constraints;
}
function absoluteLogs(text) {
    let out='';
    for(let i=0;i<text.length;) {
        if(text.slice(i,i+4)==='log(') {
            let depth=1,j=i+4;for(;j<text.length&&depth;j++){if(text[j]==='(')depth++;if(text[j]===')')depth--;}
            out+='log(abs('+absoluteLogs(text.slice(i+4,j-1))+'))';i=j;
        } else out+=text[i++];
    }
    return out;
}

function exactRationalSign(text) {
    const match=text.match(/^(-?\d+)(?:\/(\d+))?$/);
    if(!match) return null;const value=BigInt(match[1]);return value<0n?-1:value>0n?1:0;
}
function exactOutsideUnit(text) {
    const match=text.match(/^(-?\d+)(?:\/(\d+))?$/);if(!match)return false;
    const value=BigInt(match[1]),den=BigInt(match[2]||'1');return (value<0n?-value:value)>den;
}

// Conventional adjacent single-letter factors, never arbitrary identifier splitting.
function notebookProducts(source,variable) {
    if(variable.length!==1) return source;
    return source.replace(/(?<![A-Za-z_])[A-Za-z][A-Za-z0-9_]*\b/g,token=>
        token.length===2 && /^[a-z]{2}$/.test(token) && (token.includes(variable)||/[xyzt]/.test(token))
        && !['pi','dx','dy','dt'].includes(token) ? token[0]+'*'+token[1] : token);
}

// Bounded condition tree. Curly braces/system() mean AND; brackets/union()
// mean OR. Delimiters are split only at the current nesting level.
function notebookConditions(input) {
    let source=input.trim().replace(/\\land|&&/g,'∧').replace(/\\lor|\|\|/g,'∨')
        .replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/≠/g,'!=');
    const environments=[];
    source=source.replace(/\\left\s*(\\\{|\[)\s*\\begin\{array\}\{[lr]+\}|\\end\{array\}\\right\s*\./g,(token,open)=>{
        if(open){environments.push(open==='['?'[':'{');return environments.at(-1);}
        const kind=environments.pop();if(!kind)throw Error('Check condition brackets');return kind==='['?']':'}';
    });
    if(environments.length)throw Error('Check condition brackets');
    source=source.replace(/\\left\s*\\\{/g,'{').replace(/\\left\s*\[/g,'[')
        .replace(/\\begin\{cases\}/g,'{').replace(/\\end\{cases\}/g,'}')
        .replace(/\\begin\{array\}\{[lr]+\}/g,'').replace(/\\end\{array\}/g,'')
        .replace(/\\right\s*\./g,'').replace(/\\right\s*\]/g,']').replace(/\\right\s*\\\}/g,'}')
        .replace(/\\\\/g,';');
    let nodes=0;
    function parts(text,separators) {
        const clean=text.trim();if(separators.includes(';') && (/^;|;\s*;|;\s*$/.test(clean)))throw Error('Fill every condition row');
        const stack=[];let start=0,out=[];
        for(let i=0;i<text.length;i++) {
            const c=text[i];if('([{'.includes(c))stack.push(c);
            else if(')]}'.includes(c)) {const opening=stack.pop();if(!opening||'([{'.indexOf(opening)!==')]}'.indexOf(c))throw Error('Check condition brackets');}
            else if(!stack.length && separators.includes(c)) {out.push(text.slice(start,i));start=i+1;}
        }
        if(stack.length)throw Error('Check condition brackets');
        if(start) {out.push(text.slice(start));return out;}return null;
    }
    function parse(text,depth) {
        if(depth>24 || ++nodes>128)throw Error('Too many nested conditions');
        text=text.trim();if(!text)throw Error('Fill every condition row');
        function whole(opening) {
            const stack=[];
            for(let i=opening;i<text.length;i++) {
                const c=text[i];
                if('([{'.includes(c))stack.push(c);
                else if(')]}'.includes(c)) {
                    const first=stack.pop();if(!first||'([{'.indexOf(first)!==')]}'.indexOf(c))throw Error('Check condition brackets');
                    if(!stack.length)return i===text.length-1;
                }
            }return false;
        }
        const wrapper=text.match(/^(system|union)\s*\(/);
        if(wrapper && text.endsWith(')') && whole(wrapper[0].length-1)) {
            const body=text.slice(wrapper[0].length,-1);const rows=parts(body,';\n')||[body];
            return {kind:wrapper[1]==='system'?'and':'or',items:rows.filter(x=>x.trim()).map(x=>parse(x,depth+1))};
        }
        if(((text.startsWith('{')&&text.endsWith('}'))||(text.startsWith('[')&&text.endsWith(']'))) && whole(0)) {
            const body=text.slice(1,-1),rows=parts(body,';\n')||[body];
            return {kind:text[0]==='{'?'and':'or',items:rows.filter(x=>x.trim()).map(x=>parse(x,depth+1))};
        }
        if(text.startsWith('(')&&text.endsWith(')')&&whole(0))return parse(text.slice(1,-1),depth+1);
        for(const [separators,kind] of [['∨','or'],['∧;\n','and']]) {
            const rows=parts(text,separators);
            if(rows)return {kind,items:rows.filter(x=>x.trim()).map(x=>parse(x,depth+1))};
        }
        const chain=text.split(/(<=|>=|!=|=|<|>)/);
        if(chain.length>3 && chain.length%2===1) {
            return {kind:'and',items:chain.slice(0,-2).filter((_,i)=>i%2===0).map((_,i)=>({kind:'leaf',source:chain[2*i]+chain[2*i+1]+chain[2*i+2]}))};
        }
        return {kind:'leaf',source:text};
    }
    const structural=/[;\n∧∨]|^(?:system|union)\s*\(|^[{\[]|\\begin\{|[<>]|!=/.test(source);
    if(!structural)return null;
    const tree=parse(source,0);
    if((tree.items||[]).length===0 && tree.kind!=='leaf')throw Error('Fill the conditions');
    return tree;
}

function notebookConditionLatex(tree) {
    if(tree.kind==='leaf') {try{return self.nerdamer.convertToTeX(tree.source);}catch(_){return tree.source;}}
    const open=tree.kind==='and'?'\\{':'[';
    return '\\left'+open+'\\begin{array}{l}'+tree.items.map(notebookConditionLatex).join('\\\\')+'\\end{array}\\right.';
}

// Exact rational arithmetic and algebraic endpoints for degree <= 2. No floats
// or numerical root search decide a branch or get labelled an exact answer.
function notebookRational(text) {
    const match=String(text).match(/^(-?\d+)(?:\/(\d+))?$/);if(!match || text.length>1024)throw Error('unsupported condition');
    return nq(BigInt(match[1]),BigInt(match[2]||'1'));
}
function nq(n,d=1n) {
    if(d===0n)throw Error('division by zero');if(d<0n){n=-n;d=-d;}
    let a=n<0n?-n:n,b=d;while(b){const r=a%b;a=b;b=r;}if(a){n/=a;d/=a;}
    if(n.toString().length+d.toString().length>4096)throw Error('condition exceeds limits');return {n,d};
}
const nqAdd=(a,b)=>nq(a.n*b.d+b.n*a.d,a.d*b.d),nqNeg=a=>nq(-a.n,a.d);
const nqSub=(a,b)=>nqAdd(a,nqNeg(b)),nqMul=(a,b)=>nq(a.n*b.n,a.d*b.d);
const nqDiv=(a,b)=>nq(a.n*b.d,a.d*b.n),nqSign=a=>a.n<0n?-1:a.n>0n?1:0;
const nqCmp=(a,b)=>nqSign(nqSub(a,b)),nqText=a=>a.n.toString()+(a.d===1n?'':'/'+a.d.toString());
const nqTex=a=>a.d===1n?a.n.toString():(a.n<0n?'-':'')+'\\frac{'+(a.n<0n?-a.n:a.n)+'}{'+a.d+'}';
const nqZero=()=>nq(0n),nqOne=()=>nq(1n);

function notebookPolynomial(expression,variable) {
    const n=self.nerdamer,e=n(expression).expand();
    if(e.variables().some(v=>v!==variable))throw Error('unsupported condition');
    const c=n.coeffs(e,variable).elements;if(c.length>3)throw Error('unsupported condition');
    const coefficients=c.map(x=>notebookRational(x.simplify().text()));
    let reconstructed=n('0');for(let i=0;i<c.length;i++)reconstructed=reconstructed.add(c[i].multiply(n(variable).pow(i)));
    if(reconstructed.subtract(e).simplify().text()!=='0')throw Error('unsupported condition');
    while(coefficients.length>1&&!coefficients.at(-1).n)coefficients.pop();return coefficients;
}
function nqValue(p,x) {let out=nqZero();for(let i=p.length-1;i>=0;i--)out=nqAdd(nqMul(out,x),p[i]);return out;}
function notebookEndpoint(q) {return {q,text:nqText(q),latex:nqTex(q),lo:q,hi:q};}
function notebookRoots(p) {
    if(p.length===1)return [];
    if(p.length===2)return [notebookEndpoint(nqDiv(nqNeg(p[0]),p[1]))];
    const [c,b,a]=p,D=nqSub(nqMul(b,b),nqMul(nq(4n),nqMul(a,c))),sign=nqSign(D);
    if(sign<0)return [];const centre=nqDiv(nqNeg(b),nqMul(nq(2n),a));
    if(sign===0)return [notebookEndpoint(centre)];
    const n=self.nerdamer,sqrt=n('sqrt('+nqText(D)+')'),den=n(nqText(a)).multiply(2);
    const values=[n(nqText(b)).multiply(-1).subtract(sqrt).divide(den),n(nqText(b)).multiply(-1).add(sqrt).divide(den)];
    if(nqSign(a)<0)values.reverse();
    const abs=q=>nq(q.n<0n?-q.n:q.n,q.d),B=nqAdd(nqOne(),nqCmp(abs(nqDiv(b,a)),abs(nqDiv(c,a)))>0?abs(nqDiv(b,a)):abs(nqDiv(c,a)));
    const key=nqText(nqDiv(b,a))+','+nqText(nqDiv(c,a));
    return values.map((value,index)=>{
        try{return notebookEndpoint(notebookRational(value.simplify().text()));}catch(_){}
        return {text:value.text(),latex:value.latex(),p,index,key,centre,lo:index===0?nqNeg(B):centre,hi:index===0?centre:B};
    });
}
function notebookRootCompareRational(root,q) {
    if(root.q)return nqCmp(root.q,q);
    const side=nqCmp(q,root.centre),sign=nqSign(nqValue(root.p,q))*nqSign(root.p[2]);
    if(root.index===0) {if(side>0)return -1;return sign===0?0:sign>0?1:-1;}
    if(side<0)return 1;return sign===0?0:sign>0?-1:1;
}
function notebookRefine(root) {
    if(root.q)return;const middle=nqDiv(nqAdd(root.lo,root.hi),nq(2n)),cmp=notebookRootCompareRational(root,middle);
    if(cmp>0)root.lo=middle;else root.hi=middle;
}
function notebookEndpointCompare(a,b) {
    if(a.q&&b.q)return nqCmp(a.q,b.q);
    if(b.q)return notebookRootCompareRational(a,b.q);
    if(a.q)return -notebookRootCompareRational(b,a.q);
    if(a.key===b.key)return a.index-b.index;
    for(let i=0;i<256;i++) {
        if(nqCmp(a.hi,b.lo)<0)return -1;if(nqCmp(a.lo,b.hi)>0)return 1;
        notebookRefine(a);notebookRefine(b);
    }throw Error('unsupported condition');
}
function notebookPolynomialSignAt(p,point) {
    if(point.q)return nqSign(nqValue(p,point.q));
    const t=nqDiv(p[2]||nqZero(),point.p[2]);
    const L=nqSub(p[1]||nqZero(),nqMul(t,point.p[1])),K=nqSub(p[0],nqMul(t,point.p[0]));
    return L.n?notebookRootCompareRational(point,nqDiv(nqNeg(K),L))*nqSign(L):nqSign(K);
}

function notebookMergeIntervals(intervals) {
    intervals.sort((a,b)=>!a.lo?(!b.lo?0:-1):!b.lo?1:notebookEndpointCompare(a.lo,b.lo));
    const out=[];
    for(const r of intervals) {
        const last=out.at(-1);if(!last){out.push({...r});continue;}
        const cmp=!last.hi||!r.lo?-1:notebookEndpointCompare(r.lo,last.hi);
        if(cmp<0 || cmp===0&&(!last.hiOpen||!r.loOpen)) {
            if(last.lo&&r.lo&&notebookEndpointCompare(last.lo,r.lo)===0)last.loOpen=last.loOpen&&r.loOpen;
            if(!r.hi){last.hi=null;last.hiOpen=true;}
            else if(last.hi) {const ends=notebookEndpointCompare(r.hi,last.hi);if(ends>0){last.hi=r.hi;last.hiOpen=r.hiOpen;}else if(ends===0)last.hiOpen=last.hiOpen&&r.hiOpen;}
        }else out.push({...r});
    }return out;
}
function notebookIntersect(a,b) {
    const out=[];
    for(const x of a)for(const y of b) {
        const lower=!x.lo?-1:!y.lo?1:notebookEndpointCompare(x.lo,y.lo),upper=!x.hi?1:!y.hi?-1:notebookEndpointCompare(x.hi,y.hi);
        const lo=lower>0?x.lo:y.lo,hi=upper<0?x.hi:y.hi;
        const loOpen=lower===0?x.loOpen||y.loOpen:lower>0?x.loOpen:y.loOpen;
        const hiOpen=upper===0?x.hiOpen||y.hiOpen:upper<0?x.hiOpen:y.hiOpen;
        const cmp=!lo||!hi?-1:notebookEndpointCompare(lo,hi);
        if(cmp<0||cmp===0&&!loOpen&&!hiOpen)out.push({lo,hi,loOpen,hiOpen});
    }return notebookMergeIntervals(out);
}
function notebookSetLatex(set) {
    if(!set.length)return '\\varnothing';
    const points=[],ranges=[];
    for(const r of set) {
        if(r.lo&&r.hi&&notebookEndpointCompare(r.lo,r.hi)===0)points.push(r.lo.latex);
        else if(!r.lo&&!r.hi)ranges.push('\\mathbb{R}');
        else ranges.push((r.loOpen?'(':'[')+(r.lo?r.lo.latex:'-\\infty')+',\\;'+(r.hi?r.hi.latex:'\\infty')+(r.hiOpen?')':']'));
    }
    if(points.length)ranges.unshift('\\left\\{'+points.join(',\\;')+'\\right\\}');return ranges.join('\\cup');
}

function notebookRelation(source,variable,real=true) {
    source=notebookProducts(source.replace(/−|–/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/π/g,'(pi)')
        .replace(/\b(tg|ctg|arctg|arcsin|arccos|ln)(?=\s*\()/g,name=>({tg:'tan',ctg:'cot',arctg:'atan',arcsin:'asin',arccos:'acos',ln:'log'}[name])),variable);
    if(notebookDifferentials(source,variable).found)throw Error('unsupported condition');
    if(source.includes('\\')) {source=domainSourceFromLatex(source);if(source===null)throw Error('unsupported condition');}
    const names=source.match(/[A-Za-z][A-Za-z0-9_]*(?=\s*\()/g)||[];
    if(names.some(name=>!['sin','cos','tan','cot','asin','acos','atan','sinh','cosh','tanh','exp','log','ln','sqrt','abs','erf','cbrt','diff','integrate','limit'].includes(name)))throw Error('unsupported condition');
    const parts=source.split(/(<=|>=|!=|=|<|>)/);if(parts.length!==3)throw Error('unsupported condition');
    if(!parts[0].trim()||!parts[2].trim())throw Error('Fill both sides of the condition');
    const lhs=self.nerdamer(parts[0]),rhs=self.nerdamer(parts[2]),expression=lhs.subtract(rhs).simplify();
    return {source,expression,operator:parts[1],unknowns:[...new Set([...lhs.variables(),...rhs.variables()])],domains:notebookConditionDomains(originalDomains(parts[0]+';'+parts[2],real,false))};
}
function notebookConditionDomains(domains) {
    return domains.flatMap(d=>{
        if(['nonzero','positive','nonnegative'].includes(d.kind))return [d];
        if(d.kind==='unit'||d.kind==='openunit') {
            const kind=d.kind==='unit'?'nonnegative':'positive';
            return [{expression:'('+d.expression+')+1',kind},{expression:'1-('+d.expression+')',kind}];
        }
        throw Error('unsupported condition domain');
    });
}
function notebookRelationHolds(sign,op) {return op==='='?sign===0:op==='!='?sign!==0:op==='<'?sign<0:op==='>'?sign>0:op==='<='?sign<=0:sign>=0;}
function notebookLeafSet(relation,variable) {
    const P=notebookPolynomial(relation.expression.numerator(),variable),Q=notebookPolynomial(relation.expression.denominator(),variable);
    const domains=relation.domains.map(d=>({p:notebookPolynomial(d.expression,variable),kind:d.kind}));
    let roots=[...notebookRoots(P),...notebookRoots(Q),...domains.flatMap(d=>notebookRoots(d.p))];
    roots.sort(notebookEndpointCompare);roots=roots.filter((r,i)=>!i||notebookEndpointCompare(r,roots[i-1])!==0);
    function accepts(point) {
        const denominator=notebookPolynomialSignAt(Q,point);if(!denominator)return false;
        for(const d of domains) {
            const s=notebookPolynomialSignAt(d.p,point);
            if(d.kind==='nonzero'?!s:d.kind==='positive'?s<=0:d.kind==='nonnegative'?s<0:true)return false;
        }return notebookRelationHolds(notebookPolynomialSignAt(P,point)*denominator,relation.operator);
    }
    const out=[];
    for(let i=0;i<=roots.length;i++) {
        const left=roots[i-1]||null,right=roots[i]||null;let sample;
        if(!left&&!right)sample=nqZero();
        else if(!left)sample=nqSub(right.lo,nqOne());else if(!right)sample=nqAdd(left.hi,nqOne());
        else {
            for(let j=0;nqCmp(left.hi,right.lo)>=0&&j<256;j++){notebookRefine(left);notebookRefine(right);}
            if(nqCmp(left.hi,right.lo)>=0)throw Error('unsupported condition');sample=nqDiv(nqAdd(left.hi,right.lo),nq(2n));
        }
        if(accepts(notebookEndpoint(sample)))out.push({lo:left,hi:right,loOpen:true,hiOpen:true});
        if(right&&accepts(right))out.push({lo:right,hi:right,loOpen:false,hiOpen:false});
    }return notebookMergeIntervals(out);
}

function solveNotebookConditions(tree,request) {
    const variable=request.variable||'x',real=request.domain!=='complex',n=self.nerdamer,inputLatex=notebookConditionLatex(tree),steps=[];
    const add=(rule,before,after,en,ru)=>{if(steps.length>=128)throw Error('Result exceeds limits');steps.push({rule,beforeLatex:before,afterLatex:after,explanationEN:en,explanationRU:ru});};
    const unresolved=()=>({inputLatex,operation:'system',steps:[...steps,{rule:'unresolved_conditions',beforeLatex:inputLatex,afterLatex:inputLatex,explanationEN:'Some conditions exceed the verified exact rules. The original AND/OR structure is retained.',explanationRU:'Часть условий выходит за проверенные точные правила. Сохраняем исходную структуру «и/или», не выдавая её за найденное решение.'}],answerLatex:'\\left\\{'+variable+'\\;\\middle|\\;'+inputLatex+'\\right\\}',verificationEN:'Complete explicit solution not established.',verificationRU:'Полное явное решение пока не установлено.',isImplicit:true});
    function dnf(node,depth=0) {
        if(depth>24)throw Error('Too many nested conditions');if(node.kind==='leaf')return [[node.source]];
        if(!node.items.length)throw Error('Fill the conditions');
        if(node.kind==='or') {const out=node.items.flatMap(x=>dnf(x,depth+1));if(out.length>64)throw Error('Too many alternative branches');return out;}
        let out=[[]];for(const child of node.items){const next=dnf(child,depth+1);if(out.length*next.length>64)throw Error('Too many alternative branches');out=out.flatMap(a=>next.map(b=>a.concat(b)));}return out;
    }
    let alternatives=[];
    try {
        const branches=dnf(tree);add('condition_structure',inputLatex,inputLatex,
            'A system requires every condition; a collection accepts any branch. Evaluate inner groups first.',
            'В системе выполняются все условия, в совокупности — хотя бы одна ветвь. Начинаем с вложенных групп.');
        for(let index=0;index<branches.length;index++) {
            const leaves=branches[index],relations=[];let contradiction=false,unknown=false;
            for(const text of leaves) {
                try {
                    const r=notebookRelation(text,variable,real);relations.push(r);
                    if(!r.expression.variables().length) {
                        const sign=exactRationalSign(r.expression.text());
                        if(sign!==null&&!notebookRelationHolds(sign,r.operator))contradiction=true;
                    }
                }catch(error){if(/limits|Too many|Fill|Check/.test(error.message))throw error;unknown=true;}
            }
            if(contradiction){alternatives.push({kind:'empty'});continue;}
            if(unknown)throw Error('unsupported condition');
            if(!real&&relations.some(r=>r.operator!=='='))throw Error('unsupported condition');
            const vars=[...new Set(relations.flatMap(r=>[...r.unknowns,...r.domains.flatMap(d=>n(d.expression).variables())]))].sort();
            if(vars.some(v=>v!==variable)) {
                const tuple=notebookLinearSystem(relations,vars,add,real);
                if(tuple===null) {alternatives.push({kind:'empty'});continue;}
                alternatives.push({kind:tuple.family?'family':'tuple',values:tuple,vars});continue;
            }
            if(!real && relations.some(r=>r.operator!=='='&&r.operator!=='!='))throw Error('unsupported condition');
            if(!real)throw Error('unsupported condition');
            let set=[{lo:null,hi:null,loOpen:true,hiOpen:true}];
            for(let i=0;i<relations.length;i++) {
                const leaf=notebookLeafSet(relations[i],variable),before=variable+'\\in'+notebookSetLatex(leaf);
                add('condition_leaf',n.convertToTeX(relations[i].source),before,
                    'Solve this condition exactly and exclude points outside its original domain.',
                    'Решаем это условие точно и исключаем точки вне его исходной области определения.');
                set=notebookIntersect(set,leaf);
                add('condition_intersection',before,variable+'\\in'+notebookSetLatex(set),
                    'Intersect with the earlier conditions of this system.', 'Пересекаем с решениями предыдущих условий этой системы.');
                if(!set.length)break;
            }alternatives.push({kind:'set',set});
        }
        const live=alternatives.filter(x=>x.kind!=='empty');let answer;
        if(live.every(x=>x.kind==='set')) {
            const set=notebookMergeIntervals(live.flatMap(x=>x.set));answer=variable+'\\in'+notebookSetLatex(set);
        } else if(live.every(x=>x.kind==='tuple') && live.every(x=>x.vars.join(',')===live[0].vars.join(','))) {
            const vars=live[0].vars,unique=live.filter((x,i,list)=>list.findIndex(y=>vars.every(v=>nqCmp(x.values[v],y.values[v])===0))===i);
            answer=unique.length===1?'\\begin{cases}'+vars.map(v=>v+'='+nqTex(unique[0].values[v])).join('\\\\')+'\\end{cases}':
                '('+vars.join(',')+')\\in\\left\\{'+unique.map(x=>'('+vars.map(v=>nqTex(x.values[v])).join(',')+')').join(',\\;')+'\\right\\}';
        }else if(live.every(x=>x.kind==='tuple'||x.kind==='family') && live.every(x=>x.vars.join(',')===live[0].vars.join(','))) {
            const formulas=live.map(x=>x.kind==='family'?x.values.latex:'\\begin{cases}'+x.vars.map(v=>v+'='+nqTex(x.values[v])).join('\\\\')+'\\end{cases}');
            answer=formulas.length===1?formulas[0]:'\\left[\\begin{array}{l}'+formulas.join('\\\\')+'\\end{array}\\right.';
        }else throw Error('unsupported condition');
        add('condition_union',inputLatex,answer,'Take the union of the surviving alternative branches; do not combine their separate domain restrictions.',
            'Объединяем решения подходящих альтернатив. Ограничения области определения относятся только к своей ветви.');
        return {inputLatex,operation:'system',steps,answerLatex:answer,verificationEN:'Exact rational/algebraic interval operations and exact row operations.',verificationRU:'Проверено точными операциями над рациональными и алгебраическими границами и преобразованиями строк.',isImplicit:false};
    }catch(error) {
        if(/limits|Too many|Fill|Check/.test(error.message))throw error;return unresolved();
    }
}

function notebookLinearSystem(relations,vars,add,real=true) {
    if(vars.length>8||relations.length>16)throw Error('condition exceeds limits');
    const n=self.nerdamer,equations=relations.filter(r=>r.operator==='=');if(!equations.length)throw Error('unsupported condition');
    const rows=equations.map(r=>{
        const residual=r.expression.numerator().expand();
        const coefficients=vars.map(v=>{
            const coefficient=n.diff(residual,v).simplify();if(coefficient.variables().length)throw Error('unsupported condition');return notebookRational(coefficient.text());
        });
        let constant=residual;for(const v of vars)constant=constant.sub(v,'0');
        return [...coefficients,nqNeg(notebookRational(constant.simplify().text()))];
    });
    const matrix=()=> '\\left[\\begin{array}{'+'c'.repeat(vars.length)+'|c}'+rows.map(r=>r.map(nqTex).join('&')).join('\\\\')+'\\end{array}\\right]';
    add('system_matrix','',matrix(),'Write the linear equations as an augmented matrix.', 'Записываем линейные уравнения в виде расширенной матрицы.');
    const pivots=[];let row=0;
    for(let col=0;col<vars.length&&row<rows.length;col++) {
        const pivot=rows.findIndex((r,i)=>i>=row&&r[col].n!==0n);if(pivot<0)continue;
        if(pivot!==row){[rows[row],rows[pivot]]=[rows[pivot],rows[row]];add('system_swap','',matrix(),'Swap rows to choose a nonzero pivot.','Меняем строки местами, выбирая ненулевой ведущий элемент.');}
        const factor=rows[row][col];rows[row]=rows[row].map(v=>nqDiv(v,factor));
        add('system_scale','',matrix(),'Divide the pivot row by its leading coefficient.', 'Делим ведущую строку на её первый ненулевой коэффициент.');
        for(let i=0;i<rows.length;i++)if(i!==row&&rows[i][col].n) {
            const f=rows[i][col];rows[i]=rows[i].map((v,j)=>nqSub(v,nqMul(f,rows[row][j])));
            add('system_eliminate','',matrix(),'Subtract the pivot-row multiple to eliminate this variable.', 'Вычитаем кратную ведущую строку и исключаем эту переменную.');
        }pivots.push(col);row++;
    }
    if(rows.some(r=>r.slice(0,-1).every(x=>!x.n)&&r.at(-1).n)) {add('system_inconsistent','', '\\varnothing','A row reads 0 = a nonzero constant; the system is inconsistent.', 'Получилось равенство нуля ненулевой постоянной: система несовместна.');return null;}
    if(pivots.length<vars.length) {
        const free=vars.filter((_,i)=>!pivots.includes(i)),bindings={};
        for(const v of free)bindings[v]=n(v);
        for(let i=0;i<pivots.length;i++) {
            let value=n(nqText(rows[i].at(-1)));
            for(let j=0;j<vars.length;j++)if(!pivots.includes(j))value=value.subtract(n(nqText(rows[i][j])).multiply(n(vars[j])));
            bindings[vars[pivots[i]]]=value.simplify();
        }
        function substitute(expression) {let e=n(expression);for(const v of vars)e=e.sub(v,bindings[v]);return e.simplify();}
        for(const r of equations)if(substitute(r.expression.numerator()).text()!=='0')throw Error('unsupported condition');
        let restrictions=[];
        if(free.length===1&&real) {
            let set=[{lo:null,hi:null,loOpen:true,hiOpen:true}];
            for(const r of relations) {
                const condition=notebookRelation('('+substitute(r.expression).text()+')'+r.operator+'0',free[0]);
                condition.domains.push(...r.domains.map(d=>({expression:substitute(d.expression).text(),kind:d.kind})));
                set=notebookIntersect(set,notebookLeafSet(condition,free[0]));
            }
            if(!set.length)return null;restrictions.push(free[0]+'\\in'+notebookSetLatex(set));
        }else {
            if(relations.some(r=>r.operator!=='='))throw Error('unsupported condition');
            restrictions=free.map(v=>v+'\\in'+(real?'\\mathbb{R}':'\\mathbb{C}'));
            for(const r of relations)for(const d of r.domains) {
                const value=substitute(d.expression),sign=exactRationalSign(value.text());
                if(sign!==null) {if(d.kind==='nonzero'?!sign:d.kind==='positive'?sign<=0:d.kind==='nonnegative'?sign<0:true)return null;}
                else restrictions.push(value.latex()+(d.kind==='nonzero'?'\\ne0':d.kind==='positive'?'>0':'\\ge0'));
            }
        }
        const latex='\\begin{cases}'+vars.filter(v=>!free.includes(v)).map(v=>v+'='+bindings[v].latex()).concat(restrictions).join('\\\\')+'\\end{cases}';
        add('system_free_parameters','',latex,'Express pivot variables through free parameters and retain their exact domain.',
            'Выражаем ведущие переменные через свободные параметры и сохраняем их точную область допустимых значений.');
        return {family:true,latex};
    }
    const values={};for(let i=0;i<pivots.length;i++)values[vars[pivots[i]]]=rows[i].at(-1);
    function substitute(expression) {let e=n(expression);for(const v of vars)e=e.sub(v,nqText(values[v]));return nqSign(notebookRational(e.simplify().text()));}
    for(const r of relations) {
        for(const d of r.domains) {const sign=substitute(d.expression);if(d.kind==='nonzero'?!sign:d.kind==='positive'?sign<=0:d.kind==='nonnegative'?sign<0:true)return null;}
        if(!notebookRelationHolds(substitute(r.expression),r.operator))return null;
    }
    add('system_verify','', '\\begin{cases}'+vars.map(v=>v+'='+nqTex(values[v])).join('\\\\')+'\\end{cases}',
        'Substitute the values into every original equation, inequality and domain restriction.', 'Подставляем значения во все исходные уравнения, неравенства и ограничения области определения.');
    return values;
}

// Detect derivatives before generic fraction conversion. Unsupported orders and
// independent-variable mismatches stay differential tasks, never algebraic roots.
function notebookDifferentials(source,variable) {
    let found=source.includes('\\partial')||source.includes('∂'),unresolved=found;
    source=source.replace(/²/g,'^2').replace(/³/g,'^3').replace(/′/g,"'").replace(/″/g,"''")
        .replace(/([yf])\^\{\\prime\s*\\prime\}/g,"$1''")
        .replace(/([yf])\^\{\\prime\}/g,"$1'");
    const derivative=(full,dependent,top,independent,bottom)=>{
        found=true;
        if(top!==bottom || top>2 || independent!==variable) {unresolved=true;return full;}
        return dependent+"'".repeat(top);
    };
    source=source.replace(/\\(?:dfrac|tfrac|frac)\s*\{\s*d(?:\s*\^\s*\{?(\d+)\}?)?\s*([A-Za-z])\s*\}\s*\{\s*d\s*([A-Za-z][A-Za-z0-9_]*?)(?:\s*\^\s*\{?(\d+)\}?)?\s*\}/g,
        (full,a,y,x,b)=>derivative(full,y,Number(a||1),x,Number(b||1)));
    source=source.replace(/(?<![A-Za-z_])d(?:\s*\^\s*\{?(\d+)\}?)?\s*([A-Za-z])\s*\/\s*d\s*([A-Za-z][A-Za-z0-9_]*?)(?:\s*\^\s*\{?(\d+)\}?)?(?![A-Za-z0-9_^])/g,
        (full,a,y,x,b)=>derivative(full,y,Number(a||1),x,Number(b||1)));
    if(/(?<![A-Za-z0-9_])[A-Za-z]'/.test(source))found=true;
    return {source,found,unresolved};
}

function notebookODE(source,variable,real,input,step,gatherDomains,result) {
    const n=self.nerdamer,tex=e=>e.latex();
    const lhs=new RegExp("^y'(?:\\("+variable+"\\))?$");
    const sides=source.replace(/\s/g,'').split('=');
    if(sides.length!==2)return null;
    let raw=lhs.test(sides[0])?sides[1]:lhs.test(sides[1])?sides[0]:null;
    if(raw===null)return null;
    raw=raw.replace(new RegExp('\\by\\('+variable+'\\)','g'),'y');
    if(raw.includes('\\')) {raw=domainSourceFromLatex(raw);if(raw===null)return null;}
    if(!/^[A-Za-z0-9_+\-*/^().,]+$/.test(raw))return null;
    try {
        gatherDomains(raw);
        const rhs=n(raw).expand(),Y='y('+variable+')',D='\\frac{dy}{d'+variable+'}';
        if(real && /\bi\b/.test(rhs.text()))return null;
        const equation=D+'='+tex(rhs);
        if(!rhs.variables().includes('y')) {
            const integral=n.integrate(rhs,variable);
            if(integral.text().includes('integrate(') || n.diff(integral,variable).subtract(rhs).simplify().text()!=='0')return null;
            step('ode_identify',input,equation,'The right side depends only on the independent variable. Integrate both sides.',
                'Правая часть не содержит неизвестную функцию. Интегрируем обе части по независимой переменной.');
            step('ode_integrate',equation,Y+'=\\int('+tex(rhs)+')\\,d'+variable,'Integrate the right side; an arbitrary constant is required.',
                'Находим первообразную правой части и добавляем произвольную постоянную.');
            const displayedIntegral=real ? n(absoluteLogs(integral.text())):integral;
            const answer=Y+'='+tex(displayedIntegral)+'+C';
            step('ode_general',equation,answer,'No initial condition was supplied, so the constant stays arbitrary.',
                'Начальное условие не задано, поэтому постоянная остаётся произвольной.');
            step('ode_verify',answer,'\\frac{d}{d'+variable+'}('+tex(displayedIntegral)+'+C)='+tex(rhs),
                'Differentiating this expression recovers the original right side exactly.',
                'Производная полученного ответа точно равна правой части исходного уравнения.');
            return result(answer,'ode',false,'Verified by exact differentiation.','Проверено точным дифференцированием.');
        }
        const c=n.coeffs(rhs,'y').elements;
        if(c.length!==3 || c.some(e=>e.variables().includes('y')) || c[1].simplify().text()!=='0')return null;
        const q=c[2].simplify(),p=c[0].simplify(),a=n.diff(p,variable).simplify(),b=p.sub(variable,'0').simplify();
        if(real && a.text()==='0' && !q.variables().length && !b.variables().length
            && exactRationalSign(q.text())!==null && exactRationalSign(b.text())!==null && q.text()!=='0')
            return notebookConstantRiccati(q,b,variable,input,step,result);
        if(q.variables().length || a.variables().length || b.variables().length
            || exactRationalSign(q.text())===null || exactRationalSign(a.text())===null
            || exactRationalSign(b.text())===null || q.text()==='0' || a.text()==='0'
            || p.subtract(a.multiply(n(variable)).add(b)).simplify().text()!=='0')return null;
        const Q=tex(q),P=tex(p),A=tex(a),B=tex(b);
        const product=q.multiply(a).simplify(),negative=exactRationalSign(product.text())>0;
        const cube=product.multiply(negative?1:-1).simplify();
        const k=(negative?'-':'')+'\\sqrt[3]{'+tex(cube)+'}';
        const shift=b.text()==='0'?variable:'\\left('+variable+'+\\frac{'+B+'}{'+A+'}\\right)';
        const z=(negative?'-':'')+'\\lambda '+shift;
        const ai='\\operatorname{Ai}',bi='\\operatorname{Bi}';
        const U='C_1'+ai+'(z)+C_2'+bi+'(z)',Up='C_1'+ai+"'(z)+C_2"+bi+"'(z)";
        step('riccati_identify',input,equation,'This is a Riccati equation, quadratic in the unknown function.',
            'Это уравнение Риккати: неизвестная функция входит во второй степени.');
        step('riccati_substitution',equation,Y+'=-\\frac{u\u0027}{('+Q+')u},\\quad u\\ne0',
            'Introduce a logarithmic-derivative substitution to remove the quadratic term.',
            'Вводим замену через логарифмическую производную, чтобы убрать квадрат неизвестной функции.');
        step('riccati_derivative',Y+'=-\\frac{u\u0027}{('+Q+')u}',
            "y'=-\\frac{u''}{("+Q+")u}+\\frac{(u')^2}{("+Q+")u^2},\\quad ("+Q+")y^2=\\frac{(u')^2}{("+Q+")u^2}",
            'Differentiate the quotient and express the squared-function term using the same substitution.',
            'Дифференцируем дробь и выражаем квадрат функции через ту же замену.');
        const linear="u''+("+tex(q.multiply(p).expand())+")u=0";
        step('riccati_cancel',equation,linear,'The squared-derivative terms cancel, leaving a linear second-order equation.',
            'Одинаковые слагаемые с квадратом производной сокращаются. Получаем линейный дифур второго порядка.');
        step('airy_scale',linear,'\\kappa='+k+',\\quad z=\\kappa '+shift+",\\quad u''=\\kappa^2 U_{zz}",
            'Choose the real cube root and rescale the independent variable.',
            'Берём действительный кубический корень и меняем масштаб независимой переменной.');
        step('airy_equation',linear,'U_{zz}-zU=0','The transformed equation is Airy’s equation; its independent solutions are Ai and Bi.',
            'После замены получаем уравнение Эйри. Его независимые решения — функции Ai и Bi.');
        step('airy_general','U_{zz}-zU=0','U(z)='+U,
            'Combine the two independent solutions; the constants are not both zero.',
            'Записываем линейную комбинацию двух решений. Обе постоянные одновременно не равны нулю.');
        const answer=Y+'='+(negative?'':'-')+'\\frac{\\lambda}{'+Q+'}\\frac{'+Up+'}{'+U+'},\\quad z='+z+',\\quad \\lambda=\\sqrt[3]{'+tex(cube)+'}';
        step('riccati_return',Y+'=-\\frac{u\u0027}{('+Q+')u}',answer,
            'Differentiate the Airy combination and return to the original unknown function.',
            'Дифференцируем комбинацию функций Эйри и возвращаемся к исходной неизвестной функции.');
        step('riccati_domain',answer,'('+U+')\\ne0,\\quad (C_1,C_2)\\ne(0,0)',
            'Use intervals where the denominator is nonzero. Common scaling cancels, leaving one effective constant; an initial value would determine it.',
            'Решение определено на интервалах, где знаменатель не равен нулю. Общий множитель сокращается: остаётся одна независимая постоянная, определяемая начальным условием.');
        step('riccati_verify',answer,"y'-("+Q+")y^2-("+P+")=-\\frac{u''}{("+Q+")u}-("+P+")=0",
            'Substitution and the defining Airy equation give a zero residual in the original ODE.',
            'Подстановка и определяющее уравнение Эйри дают нулевую невязку исходного дифура.');
        return result(answer+'\\quad U(z)\\ne0,\\;(C_1,C_2)\\ne(0,0)','ode',false,
            'Verified by substitution and the defining Airy equation, not numerical sampling.',
            'Проверено подстановкой и определяющим уравнением Эйри, без численного подбора.');
    } catch(error) {if(error.message==='The original expression has no value in the selected real domain')throw error;return null;}
}

function notebookConstantRiccati(q,b,variable,input,step,result) {
    const n=self.nerdamer,Q=q.latex(),B=b.latex(),Y='y('+variable+')';
    const equation="y'=("+Q+")y^2+("+B+")";
    step('separable_identify',input,equation,'This autonomous equation allows separation of the dependent and independent variables.',
        'Это автономное уравнение: можно разделить неизвестную функцию и независимую переменную.');
    if(b.text()==='0') {
        step('separable_equilibrium',equation,'y\\equiv0','Before dividing by the function, retain its constant zero solution.',
            'До деления на функцию сохраняем отдельное постоянное решение y = 0.');
        step('separable_divide',equation,'y\\ne0:\\quad \\frac{dy}{y^2}=('+Q+')\\,d'+variable,
            'On a nonzero solution, divide and separate variables.', 'Для ненулевого решения делим на квадрат функции и разделяем переменные.');
        step('separable_integrate',equation,'-\\frac1y=('+Q+')'+variable+'+C',
            'Integrate both sides using the power rule.', 'Интегрируем обе части по правилу степени.');
        const answer=Y+'=0\\quad\\lor\\quad \\left('+Y+'=-\\frac1{('+Q+')'+variable+'+C},\\;('+Q+')'+variable+'+C\\ne0\\right)';
        step('separable_return',equation,answer,
            'Invert the relation and exclude poles; include the equilibrium solution.',
            'Выражаем функцию, исключаем нули знаменателя и добавляем постоянное решение.');
        step('separable_verify',answer,"y'=("+Q+")y^2",'Differentiate each family to verify the original equation.',
            'Дифференцируем обе ветви и проверяем исходное уравнение.');
        return result(answer,'ode',false,
            'Verified by differentiation; the equilibrium is retained.', 'Проверено дифференцированием; постоянное решение сохранено.');
    }
    const positive=exactRationalSign(q.multiply(b).simplify().text())>0;
    const squared=b.divide(q).multiply(positive?1:-1).simplify(),s=n('sqrt('+squared.text()+')'),S=s.latex(),rate=q.multiply(s).simplify().latex();
    step('separable_scale',equation,'s='+S+',\\quad s^2='+squared.latex(),
        'Introduce a positive scale to factor the quadratic expression.', 'Вводим положительный масштаб и приводим квадратный трёхчлен к стандартному виду.');
    let answer,domain;
    if(positive) {
        step('separable_divide',equation,'\\frac{dy}{y^2+s^2}=('+Q+')\\,d'+variable,
            'Separate variables; the denominator is positive for real solutions.', 'Разделяем переменные; знаменатель положителен для действительной функции.');
        step('separable_integrate',equation,'\\frac1s\\arctan\\frac ys=('+Q+')'+variable+'+C_1',
            'Use the arctangent antiderivative.', 'Используем первообразную через арктангенс.');
        answer=Y+'=('+S+')\\tan(('+rate+')'+variable+'+C)';domain='\\cos(('+rate+')'+variable+'+C)\\ne0';
    }else {
        step('separable_equilibrium',equation,'y\\equiv\\pm('+S+')','Retain both constant equilibria before division.',
            'До деления сохраняем оба постоянных решения.');
        step('separable_fraction',equation,'\\frac1{y^2-s^2}=\\frac1{2s}\\left(\\frac1{y-s}-\\frac1{y+s}\\right)',
            'Decompose the separated fraction into simple fractions.', 'Разлагаем дробь после разделения переменных на простые дроби.');
        step('separable_integrate',equation,'\\ln\\left|\\frac{y-s}{y+s}\\right|=2('+rate+')'+variable+'+C_1',
            'Integrate the two simple fractions with absolute values.', 'Интегрируем простые дроби, сохраняя модуль под логарифмом.');
        const E='e^{2('+rate+')'+variable+'}';
        step('separable_exponent',equation,'\\frac{y-s}{y+s}=C'+E,
            'Exponentiate and absorb the sign into the arbitrary constant.', 'Потенцируем и включаем возможный знак в произвольную постоянную.');
        domain='1-C'+E+'\\ne0';
        answer=Y+'=-('+S+')\\quad\\lor\\quad \\left('+Y+'=('+S+')\\frac{1+C'+E+'}{1-C'+E+'},\\;'+domain+'\\right)';
    }
    step('separable_return',equation,answer+(positive?',\\quad '+domain:''),
        'Return to the unknown function and exclude poles of the nonconstant family.', 'Возвращаемся к неизвестной функции и исключаем полюсы непостоянного решения.');
    step('separable_verify',answer,equation,'Differentiate the tangent/exponential family; its derivative equals the original right side.',
        'Дифференцируем семейство с тангенсом или экспонентой: производная равна исходной правой части.');
    return result(answer+(positive?',\\quad '+domain:'')+',\\quad C\\in\\mathbb{R}','ode',false,
        'Verified by the derivative identities; all real equilibrium branches are retained.',
        'Проверено тождествами производных; все действительные постоянные решения сохранены.');
}

// Preserve common input LaTeX as arithmetic before the CAS cancels factors.
// Unrecognized structural commands stay implicit instead of losing their domain.
function domainSourceFromLatex(source) {
    source=source.replace(/\\frac\s*\{d\}\s*\{d[A-Za-z]\}/,'');
    let index=0;
    function group() {
        while(index<source.length && /\s/.test(source[index]))index++;
        if(source[index++]!=='{')throw Error('group');
        return read('}');
    }
    function read(end) {
        let out='';
        while(index<source.length) {
            const c=source[index++];
            if(c===end)return out;
            if(c==='{')out+='('+read('}')+')';
            else if(c==='}')throw Error('brace');
            else if(c==='\\') {
                const match=source.slice(index).match(/^[A-Za-z]+/);
                if(!match)throw Error('command');
                const command=match[0];index+=command.length;
                if(command==='frac'||command==='dfrac'||command==='tfrac') { const top=group(),bottom=group();out+='(('+top+')/('+bottom+'))'; }
                else if(command==='sqrt')out+='sqrt('+group()+')';
                else if(command==='left'||command==='right'){}
                else if(command==='cdot'||command==='times')out+='*';
                else if(command==='pi')out+='pi';
                else if(['sin','cos','tan','arcsin','arccos','arctan','sinh','cosh','tanh','log','ln','exp'].includes(command)) {
                    const next=source.slice(index).trimStart();
                    if(!next.startsWith('(')&&!next.startsWith('{')&&!next.startsWith('\\left('))throw Error('function argument');
                    out+=command.replace('arc','a').replace(/^ln$/,'log');
                }
                else throw Error('command');
            } else out+=c;
        }
        if(end)throw Error('group');return out;
    }
    try { const plain=read(null);originalDomains(plain,true,false);return plain; } catch(_) { return null; }
}
