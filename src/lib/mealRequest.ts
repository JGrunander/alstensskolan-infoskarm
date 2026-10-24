/** Bound stalled connections and abort requests when their screen is unmounted. */
export function mealRequest<T>(request:(signal:AbortSignal)=>PromiseLike<T>,parent?:AbortSignal,timeoutMs=12000):Promise<T> {
  return new Promise((resolve,reject)=>{
    const controller=new AbortController();let finished=false;
    const finish=(error:unknown,result?:T)=>{
      if(finished)return;finished=true;clearTimeout(timer);parent?.removeEventListener('abort',cancel);
      if(error)reject(error);else resolve(result as T);
    };
    const cancel=()=>{controller.abort();finish(new Error('Matsedelshämtningen avbröts'));};
    const timer=setTimeout(()=>{controller.abort();finish(new Error('Matsedelshämtningen tog för lång tid'));},timeoutMs);
    if(parent?.aborted){cancel();return;}
    parent?.addEventListener('abort',cancel,{once:true});
    try{Promise.resolve(request(controller.signal)).then(value=>finish(null,value),error=>finish(error));}catch(error){finish(error);}
  });
}
