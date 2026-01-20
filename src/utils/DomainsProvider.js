/**
 * match url against domain rule patterns
 *
 * @export
 * @param {Array<string>} urlPatterns
 * @param {string} urlToCheck
 * @returns {{ pattern: string | null; match: boolean; }}
 */
export function matchUrlForDomainRule(urlPatterns, urlToCheck) {
    try {
      for (const pattern of urlPatterns) {
        if (validateCustomUrl(pattern, urlToCheck)) {
          return { pattern, match: true };
        }
      }
      return { pattern: null, match: false };
    } catch (error) {
      return { pattern: null, match: false };
    }
  }
  
  /**
   * break down domain into parts
   *
   * @param {string} domain
   * @returns {({ subDomain?: string | undefined; secondLevelDomain: string; topLevelDomain: string; })}
   */
  function breakDomain(domain) {
    const domainProp = domain.split('.');
  
    if (domainProp.length > 2) {
      return {
        subDomain: domainProp[0],
        secondLevelDomain: domainProp[1],
        topLevelDomain: domainProp[2],
      };
    }
  
    return {
      secondLevelDomain: domainProp[0],
      topLevelDomain: domainProp[1],
    };
  }
  
  
  /**
   * validate a domain rule url pattern with an url
   * 
   * @param {string} patternToCheck
   * @param {string} url
   * @returns {boolean}
   */
  function validateCustomUrl(patternToCheck, url) {
    if (url.endsWith('/')) {
      url = url.slice(0, url.length - 1);
    }
  
    if (patternToCheck.endsWith('/')) {
      patternToCheck = patternToCheck.slice(0, patternToCheck.length - 1);
    }
  
    const patternParts = patternToCheck.trim().split('/');
    patternParts.splice(1, 1);
  
    const urlParts = url.trim().split('/');
    urlParts.splice(1, 1);
  
    if (patternParts.length >= 2 && urlParts.length >= 2) {
      const [patternProtocol, patternDomain, ...patternPathParts] = patternParts;
      const [protocol, domain, ...pathParts] = urlParts;
  
      const patternPath = patternPathParts.join('/');
      const urlPath = pathParts.join('/');
  
      if (patternProtocol !== '*:' && patternProtocol !== protocol) {
        return false;
      }
  
      const brokenPatternDomain = breakDomain(patternDomain);
      const brokenUrlDomain = breakDomain(domain);
  
      if (Object.keys(brokenPatternDomain).length !== Object.keys(brokenUrlDomain).length) {
        return false;
      }
  
      if (brokenPatternDomain.subDomain && brokenPatternDomain.subDomain !== '*') {
        if (brokenPatternDomain.subDomain !== brokenUrlDomain.subDomain) {
          return false;
        }
      }
  
      if (brokenPatternDomain.secondLevelDomain !== brokenUrlDomain.secondLevelDomain) {
        return false;
      }
  
      if (brokenPatternDomain.topLevelDomain !== brokenUrlDomain.topLevelDomain) {
        return false;
      }
  
      if (patternPath && patternPath.includes('*')) {
        const findMatch = patternPath.split('*');
  
        if (!urlPath.startsWith(findMatch[0])) {
          return false;
        }
      } else if (patternPath !== urlPath) {
        return false;
      }
    } else {
      return false;
    }
  
    return true;
  }