export function upload(url, body, onProgress) {
  // anti-slop-ignore JS-03: upload progress events are not available through fetch here
  const request = new XMLHttpRequest();
  request.upload.onprogress = onProgress;
  request.open('POST', url);
  request.send(body);
}
