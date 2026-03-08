import express, { type Request, type Response } from 'express'
import { UAParser } from 'ua-parser-js'
import prisma from '../prisma.js'
import { clearCacheByPattern } from '../lib/redis.js'

const router = express.Router()

function getDeviceInfo(userAgent: string) {
  const parser = new UAParser(userAgent)
  const result = parser.getResult()
  
  let deviceType = 'desktop'
  if (result.device.type === 'mobile') deviceType = 'mobile'
  else if (result.device.type === 'tablet') deviceType = 'tablet'
  
  return {
    deviceType,
    os: result.os.name || 'Unknown',
    browser: result.browser.name || 'Unknown',
    browserVersion: result.browser.version || ''
  }
}

function getDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return ''
  }
}

function extractPath(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.pathname + urlObj.search
  } catch {
    return url
  }
}

router.get('/track', async (req: Request, res: Response) => {
  try {
    const { 
      code, 
      p: url, 
      t: title, 
      r: referrer, 
      sid: sessionId,
      vid: visitorId,
      d: duration
    } = req.query

    if (!code || !url) {
      return res.status(400).json({ success: false, error: 'Missing required parameters' })
    }

    const trackingCode = code as string
    const website = await prisma.website.findUnique({
      where: { trackingCode }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Invalid tracking code' })
    }

    const userAgent = req.headers['user-agent'] || ''
    const ipAddress = req.ip || req.socket.remoteAddress || ''
    const { deviceType, os, browser, browserVersion } = getDeviceInfo(userAgent)
    
    const referrerDomain = referrer ? getDomain(referrer as string) : null
    const path = extractPath(url as string)

    let visitor = null
    if (visitorId) {
      visitor = await prisma.siteVisitor.findUnique({
        where: {
          siteId_visitorId: {
            siteId: website.id,
            visitorId: visitorId as string
          }
        }
      })
    }

    if (visitor) {
      await prisma.siteVisitor.update({
        where: { id: visitor.id },
        data: {
          lastVisit: new Date(),
          totalVisits: { increment: 1 },
          totalPageviews: { increment: 1 }
        }
      })
    } else if (visitorId) {
      visitor = await prisma.siteVisitor.create({
        data: {
          siteId: website.id,
          visitorId: visitorId as string,
          firstVisit: new Date(),
          lastVisit: new Date(),
          totalVisits: 1,
          totalPageviews: 1
        }
      })
    }

    await prisma.pageViewLog.create({
      data: {
        siteId: website.id,
        visitorId: visitor?.id,
        sessionId: sessionId as string || null,
        url: url as string,
        path,
        title: title as string || null,
        referrer: referrer as string || null,
        referrerDomain,
        userAgent,
        ipAddress,
        deviceType,
        os,
        browser,
        browserVersion,
        visitTime: new Date(),
        duration: duration ? parseInt(duration as string) : null,
        isBounce: false
      }
    })

    // 清除相关缓存
    await clearCacheByPattern(`stats:*:${website.id}:*`)

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Track error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.post('/track', async (req: Request, res: Response) => {
  try {
    const { 
      code, 
      url, 
      title, 
      referrer, 
      sessionId,
      visitorId,
      duration
    } = req.body

    if (!code || !url) {
      return res.status(400).json({ success: false, error: 'Missing required parameters' })
    }

    const trackingCode = code
    const website = await prisma.website.findUnique({
      where: { trackingCode }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Invalid tracking code' })
    }

    const userAgent = req.headers['user-agent'] || ''
    const ipAddress = req.ip || req.socket.remoteAddress || ''
    const { deviceType, os, browser, browserVersion } = getDeviceInfo(userAgent)
    
    const referrerDomain = referrer ? getDomain(referrer) : null
    const path = extractPath(url)

    let visitor = null
    if (visitorId) {
      visitor = await prisma.siteVisitor.findUnique({
        where: {
          siteId_visitorId: {
            siteId: website.id,
            visitorId
          }
        }
      })
    }

    if (visitor) {
      await prisma.siteVisitor.update({
        where: { id: visitor.id },
        data: {
          lastVisit: new Date(),
          totalVisits: { increment: 1 },
          totalPageviews: { increment: 1 }
        }
      })
    } else if (visitorId) {
      visitor = await prisma.siteVisitor.create({
        data: {
          siteId: website.id,
          visitorId,
          firstVisit: new Date(),
          lastVisit: new Date(),
          totalVisits: 1,
          totalPageviews: 1
        }
      })
    }

    await prisma.pageViewLog.create({
      data: {
        siteId: website.id,
        visitorId: visitor?.id,
        sessionId: sessionId || null,
        url,
        path,
        title: title || null,
        referrer: referrer || null,
        referrerDomain,
        userAgent,
        ipAddress,
        deviceType,
        os,
        browser,
        browserVersion,
        visitTime: new Date(),
        duration: duration || null,
        isBounce: false
      }
    })

    // 清除相关缓存
    await clearCacheByPattern(`stats:*:${website.id}:*`)

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Track error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/script/:code', async (req: Request, res: Response) => {
  try {
    const { code } = req.params
    
    const website = await prisma.website.findUnique({
      where: { trackingCode: code }
    })

    if (!website) {
      return res.status(404).send('Invalid tracking code')
    }

    const apiUrl = process.env.VITE_API_URL || 'http://localhost:3001/api'

    const script = `
(function() {
  var _va = window._va || {};
  _va.siteId = '${code}';
  _va.sessionId = _va.sessionId || Math.random().toString(36).substr(2, 9);
  _va.visitorId = _va.visitorId || Math.random().toString(36).substr(2, 9) + Date.now();
  
  window._va = _va;

  function track() {
    var data = {
      code: _va.siteId,
      p: window.location.href,
      t: document.title,
      r: document.referrer,
      sid: _va.sessionId,
      vid: _va.visitorId
    };
    
    var img = new Image();
    img.src = '${apiUrl}/collect/track?' + Object.keys(data).map(function(k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(data[k]);
    }).join('&');
  }

  if (document.readyState === 'complete') {
    track();
  } else {
    window.addEventListener('load', track);
  }

  var _originalPushState = history.pushState;
  history.pushState = function() {
    _originalPushState.apply(this, arguments);
    track();
  };

  window.addEventListener('popstate', track);
})();
`

    res.setHeader('Content-Type', 'application/javascript')
    res.send(script)
  } catch (error) {
    console.error('Script error:', error)
    res.status(500).send('Error')
  }
})

export default router