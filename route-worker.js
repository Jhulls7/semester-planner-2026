importScripts('academic-catalog.js', 'route-engine.js');
self.onmessage = ({data}) => {
  try {
    const result = self.AcademicRouteEngine.optimize(data.scenario);
    self.postMessage({id:data.id,result});
  } catch (error) {
    self.postMessage({id:data.id,error:String(error?.message||error)});
  }
};
