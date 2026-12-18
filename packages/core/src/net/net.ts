import type { IncomingMessage } from 'node:http'
import { useService } from 'src/common/service'
import fs from 'src/io/fs/filesystem'
import { Shell } from 'src/io/shell'
import { unzip } from 'src/io/zlib'
import path from 'src/path'
import { TimeoutError, uniqueId, withTimeout } from "src/utils"
import { _options, File, JSBridge, reqnode } from 'typora'


const DOWNLOAD_TIMEOUT_MS = 180_000


export enum Downloader {
  Typora = "Typora",
  Nodejs = "Nodejs",
  CLI = "CLI",
}

/**
 * Download zip file and extract it into temporary folder.
 *
 * @returns Temporary folder full path
 */
export function downloadThenUnzipToTemp(url: string) {
  const tmpDir = path.join(_options.userDataPath, 'plugins', '_temp')
  const tmpDirname = uniqueId()
  const tmpZippath = path.join(tmpDir, `${tmpDirname}.zip`)
  const tmp = path.join(tmpDir, tmpDirname)

  return fs.mkdir(tmpDir)
    .then(() => downloadWithTimeout(url, tmpZippath))
    .then(() => checkFileExistence(tmpZippath))
    .then(() => unzip(tmpZippath, tmp))
    .then(() => fs.remove(tmpZippath))
    .then(() => tmp)
}

/**
 * Limit only the network transfer. Extraction and file operations run to
 * completion, so a timeout never leaves a half-finished install behind.
 */
function downloadWithTimeout(url: string, dest: string) {
  const downloading = download(url, dest)
  return withTimeout(
    downloading,
    DOWNLOAD_TIMEOUT_MS,
    useService('i18n').t.net.downloadTimeout,
  ).catch(error => {
    if (error instanceof TimeoutError) {
      const cleanUp = () => fs.remove(dest).catch(() => { })
      cleanUp()
      // Not every downloader can abort an in-flight request; remove the
      // archive again if it finishes writing after the timeout.
      downloading.then(cleanUp, cleanUp)
    }
    throw error
  })
}

function download(url: string, dest: string) {
  if (File.isNode) {
    const settings = useService('settings')
    return settings.get('downloader') === Downloader.Typora
      ? downloadByTypora(url, dest)
      : downloadByNodejs(url, dest)
  }
  else {
    return Shell.run(`curl -fLsS ${Shell.escape(url)} -o ${Shell.escape(dest)}`)
  }
}

function downloadByTypora(url: string, dest: string) {
  const dir = path.dirname(dest)
  const file = path.basename(dest)
  return JSBridge.invoke('app.download', url, dir, file)
}

function downloadByNodejs(url: string, dest: string, maxRedirects = 5) {
  return new Promise<void>((resolve, reject) => {
    let isFinished = false
    const fs = reqnode('fs') as typeof import('fs')

    doRequest(url)

    function doRequest(currentUrl: string, redirectCount = 0) {
      const [module] = currentUrl.match(/^https?/)
      const net = reqnode(module)

      net
        .get(currentUrl, (response: IncomingMessage) => {

          if ([301, 302, 303, 307, 308].includes(response.statusCode || 0)) {
            if (redirectCount >= maxRedirects) {
              return throws(new Error('Too many redirects'))
            }
            const { location } = response.headers
            if (!location) {
              return throws(new Error('Redirect location header missing'));
            }
            const newUrl = new URL(location, currentUrl).toString()
            response.resume()
            return doRequest(newUrl, redirectCount + 1)
          }

          if (response.statusCode !== 200) {
            response.resume()
            return throws(new Error(`Request Failed. Status Code: ${response.statusCode}`))
          }

          const file = fs.createWriteStream(dest)
          response
            .pipe(file)
            .on('error', cleanUp)
          file
            .on('finish', () => file.close(() => resolve()))
            .on('error', cleanUp)

          function cleanUp(err: Error) {
            if (isFinished) return
            isFinished = true
            file.close(() => fs.unlink(dest, () => throws(err)))
          }
        })
        .on('error', throws)

      function throws(err: Error) {
        reject(err)
        useService('notice', [err.message, 0])
      }
    }
  })
}

function checkFileExistence(path: string) {
  return fs.access(path)
    .catch((err) => {
      const i18n = useService('i18n')
      useService('notice', [i18n.t.net.fileDownloadFailed, 0])
      throw err
    })
}
