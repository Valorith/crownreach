export async function call(url,body) {
  const result=await fetch(url,body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {})
  if(result.status===401 && document.getElementById('account-charter')){location.replace('/');throw Error('Your sign-in has expired.')}
  const data=await result.json()
  if (!result.ok) throw Error(data.error || 'The chart could not be read.')
  return data
}
