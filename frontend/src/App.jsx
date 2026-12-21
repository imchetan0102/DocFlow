
import { useEffect, useState } from 'react'
import './App.css'
import api, { setAuthTokens, clearAuthTokens } from './api'

function App() {
  const [url, setUrl] = useState('')
  const [customAlias, setCustomAlias] = useState('')
  const [shortUrl, setShortUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [accessToken, setAccessToken] = useState(
    sessionStorage.getItem('accessToken') || ''
  )
  const [refreshToken, setRefreshToken] = useState(
    sessionStorage.getItem('refreshToken') || ''
  )

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(
      sessionStorage.getItem('accessToken') &&
      sessionStorage.getItem('refreshToken')
    )
  )
  const [showOwnerLogin, setShowOwnerLogin] = useState(false)
  // Public Dashboard
  const [publicStats, setPublicStats] = useState(null)
  const [publicLoading, setPublicLoading] = useState(true)

  const [loginError, setLoginError] = useState('')
  const [myLinks, setMyLinks] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)







 const pageSize = 5

const allLinks = publicStats?.links || []

const totalPages = Math.ceil(allLinks.length / pageSize)

const displayedLinks = allLinks.slice(
  (currentPage - 1) * pageSize,
  currentPage * pageSize
)

const totalLinks = publicStats?.total_links ?? 0

const totalClicks = publicStats?.total_clicks ?? 0

const activeLinks = publicStats?.active_links ?? 0

const customAliases = allLinks.filter(
  (link) => link.short_code
).length


  // Load user's links
  const loadMyLinks = async (token) => {
    try {
      const response = await api.get('/api/urls/', {
        params: {
          ordering: '-created_at',
          page: currentPage,
          page_size: pageSize,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setMyLinks(response.data.results || response.data)
      setTotalCount(response.data.count || 0)
    } catch (err) {
      console.error('Unable to load links:', err)
    }
  }

  useEffect(() => {
    if (isLoggedIn && accessToken) {
      loadMyLinks(accessToken)
    }
  }, [isLoggedIn, accessToken, currentPage])





  // Load public dashboard for everyone
 // Load public dashboard
  const loadPublicDashboard = async () => {
    try {
      const response = await api.get('/api/public/dashboard/')
      setPublicStats(response.data)
    } catch (err) {
      console.error('Unable to load public dashboard:', err)
    } finally {
      setPublicLoading(false)
    }
  }

  useEffect(() => {
    loadPublicDashboard()
  }, [])



  // Login
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)

    try {
      const response = await api.post('/api/token/', {
        username,
        password,
      })

      const token = response.data.access
      const refresh = response.data.refresh

      setAccessToken(token)
      setRefreshToken(refresh)
      setAuthTokens(token, refresh)
      setIsLoggedIn(true)
      setShowOwnerLogin(false)
      setPassword('')

      await loadMyLinks(token)
      await loadPublicDashboard()
    } catch (err) {
      setLoginError(
        err.response?.data?.detail || 'Invalid username or password'
      )
    } finally {
      setLoginLoading(false)
    }
  }




//   // Public Recruiter Access
// const handleGuestAccess = async (e) => {
//   e.preventDefault()

//   const name = guestNameInput.trim()

//   if (!name) {
//     setGuestError('Please enter your name.')
//     return
//   }

//   setGuestLoading(true)
//   setGuestError('')

//   try {
//     const response = await api.get('/api/public/dashboard/')

//     setPublicStats(response.data)
//     setGuestName(name)
//     setIsGuest(true)
//     setCurrentPage(1)

//   } catch (err) {
//     console.error('Unable to load public dashboard:', err)
//     setGuestError(
//       'Unable to load the dashboard. Please try again.'
//     )
//   } finally {
//     setGuestLoading(false)
//   }
// }





// // Exit Recruiter Preview
// const handleGuestExit = () => {
//   setIsGuest(false)
//   setGuestName('')
//   setGuestNameInput('')
//   setPublicStats(null)
//   setGuestError('')
//   setError('')
//   setSuccessMessage('')
//   setShortUrl('')
// }






  // Delete URL
  const handleDelete = async (id) => {
  const confirmed = window.confirm(
      'Are you sure you want to delete this short URL?'
    )

    if (!confirmed) return

    setError('')
    setSuccessMessage('')

    try {
      await api.delete(`/api/urls/${id}/`)

      setSuccessMessage('Short URL deleted successfully!')

      const response = await api.get('/api/public/dashboard/')
      setPublicStats(response.data)

    } catch (err) {
      console.error('Unable to delete URL:', err)
      setError('Unable to delete this URL. Please try again.')
    }
  }

  // Shorten URL
 const handleShorten = async (e) => {
  e.preventDefault()
  setError('')
  setSuccessMessage('')
  setShortUrl('')

  if (!url.trim()) {
    setError('Please enter a URL')
    return
  }

  try {
    const parsedUrl = new URL(url)
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Invalid protocol')
    }
  } catch {
    setError('Please enter a valid URL including https://')
    return
  }

  setLoading(true)

  try {
    const response = await api.post('/api/urls/', {
      original_url: url.trim(),
      ...(customAlias.trim() && {
        short_code: customAlias.trim(),
      }),
    })

    setShortUrl(
      `${api.defaults.baseURL}/${response.data.short_code}/`
    )

    setUrl('')
    setCustomAlias('')
    setSuccessMessage('Your short URL is ready! 🎉')

    await loadPublicDashboard()

  } catch (err) {
    setError(
      err.response?.data?.detail ||
      'Unable to shorten URL. Please try again.'
    )
  } finally {
    setLoading(false)
  }
}

  // Copy generated URL
  const handleCopy = async () => {
    setError('')
    setSuccessMessage('')

    try {
      await navigator.clipboard.writeText(shortUrl)
      setSuccessMessage('Copied! Ready to share. 📋')
    } catch {
      setError('Unable to copy the URL. Please copy it manually.')
    }
  }

  // Logout
  const handleLogout = () => {
    clearAuthTokens()
    setAccessToken('')
    setRefreshToken('')
    setIsLoggedIn(false)
    setUsername('')
    setPassword('')
    setUrl('')
    setCustomAlias('')
    setShortUrl('')
    setError('')
    setSuccessMessage('')
    setLoginError('')
    setMyLinks([])
    setTotalCount(0)
    setCurrentPage(1)
  }

  const getShortLink = (code) =>
    `${api.defaults.baseURL}/${code}/`

  return (
    <div className="app">

      {/* Header */}
      <header className="navbar">
        <a href="/" className="brand">
          Doc<span>Flow</span>
          <span className="brand-dot">.</span>
        </a>

        <div className="nav-right">
          <span className="nav-tagline">Simple. Fast. Short.</span>

          {isLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="nav-logout"
            >
              Logout ↗
            </button>
          )}

          {!isLoggedIn && !showOwnerLogin && (
            <button
              type="button"
              onClick={() => setShowOwnerLogin(true)}
              className="nav-logout"
            >
              Owner Login ↗
            </button>
          )}
        </div>
      </header>







      <main className="main-content">

        {showOwnerLogin && !isLoggedIn ? (

          /* Login screen */
          <section className="login-section">
            <div className="welcome-badge">
              ✦ YOUR SMART LINK SPACE
            </div>

            <h1>
              Welcome to <span>DocFlow.</span>
            </h1>

            <p className="subtitle">
              Your links deserve to be short, smart and simple.
            </p>

            {/* Recruiter Public Access
            <form onSubmit={handleGuestAccess} className="login-form">
              <label>Explore as a Recruiter</label>

              <input
                type="text"
                placeholder="Enter your name"
                value={guestNameInput}
                onChange={(e) => setGuestNameInput(e.target.value)}
                required
              />

              <button type="submit" disabled={guestLoading}>
                {guestLoading ? 'Loading Dashboard...' : 'Explore DocFlow →'}
              </button>
            </form>

            {guestError && <p className="error">{guestError}</p>}

            <p className="subtitle">— OR OWNER SIGN IN —</p> */}



            <form onSubmit={handleLogin} className="login-form">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit" disabled={loginLoading}>
                {loginLoading ? 'Signing in...' : 'Sign in to DocFlow →'}
              </button>
            </form>

            {loginError && (
              <p className="error">{loginError}</p>
            )}
            <button
              type="button"
              onClick={() => setShowOwnerLogin(false)}
              className="nav-logout"
            >
              ← Back to Dashboard
            </button>
          </section>

        ) : (









          /* Dashboard */

          
          <section className="dashboard">

            {/* Dashboard title */}
            <div className="dashboard-title">
              <h1>Link Management Dashboard</h1>
              <p>Transform long URLs into powerful, trackable short links with advanced analytics.</p>
              <div className="personal-greeting">
                {isLoggedIn ? (
                  <>Welcome back, <strong>Chetan!</strong> 👋</>
                ) : (
                  <>Welcome to <strong>DocFlow!</strong> 👋</>
                )}
              </div>
            </div>

            {/* Four statistics cards */}
            <div className="dashboard-stats">

              <div className="stat-card">
                <div className="stat-top">
                  <span>🔗</span>
                  <span className="stat-line blue"></span>
                </div>
                <h2>{totalLinks}</h2>
                <p>Total Links</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>↗</span>
                  <span className="stat-line green"></span>
                </div>
                <h2>{totalClicks}</h2>
                <p>Total Clicks</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>📊</span>
                  <span className="stat-line purple"></span>
                </div>
                <h2>{displayedLinks.length}</h2>
                <p>Links Available</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>⚡</span>
                  <span className="stat-line orange"></span>
                </div>
                <h2>{activeLinks}</h2>
                <p>Active Links</p>
              </div>

            </div>

            {/* Main two-column layout */}
            <div className="dashboard-layout">




              {/* Left: Create short link */}
                <div className="create-panel">
                  <div className="panel-banner create-banner">
                    <h2>Create Short Link</h2>
                    <p>Transform your long URLs instantly.</p>
                  </div>
                  <div className="panel-content">

                    <div className="panel-heading">
                      <span>✂️</span>
                      <div>
                        <h2>Shorten Your URL</h2>
                        <p>Turn long links into shareable URLs.</p>
                      </div>
                    </div>
                    <form onSubmit={handleShorten} className="shorten-form">
                      <label>Original URL</label>
                      <input
                        type="url"
                        placeholder="https://example.com/very-long-url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                      />
                      <label>Custom Alias <span>(optional)</span></label>
                      <input
                        type="text"
                        placeholder="e.g. my-awesome-link"
                        value={customAlias}
                        onChange={(e) => setCustomAlias(e.target.value)}
                      />

                      <button type="submit" disabled={loading}>
                        {loading ? 'Creating...' : '✦ Shorten URL'}
                      </button>

                    </form>

                    {error && <p className="error">{error}</p>}

                    {successMessage && (
                      <p className="success-message">{successMessage}</p>
                    )}

                    {shortUrl && (
                      <div className="result">
                        <small>Your new short link</small>
                        <a href={shortUrl} target="_blank" rel="noreferrer">
                          {shortUrl}
                        </a>
                        <button type="button" onClick={handleCopy}>
                          Copy Link
                        </button>
                      </div>
                    )}

                  </div>
                </div>
              {/* Right: Your links */}
              <div className="links-panel">

                <div className="panel-banner links-banner">
                  <div>
                    <h2>Your Links</h2>
                    <p>Manage and track your shortened URLs.</p>
                  </div>
                  <span className="panel-dots">● ● ●</span>
                </div>

                <div className="panel-content">

                  <div className="links-heading">
                    <h2>Your Links ({totalLinks})</h2>
                    <span>↗ {totalClicks} Total Clicks</span>
                  </div>

                  {displayedLinks.length === 0 ? (
                    <div className="empty-state">
                      <div>🔗</div>
                      <h3>No links yet</h3>
                      <p>Create your first short link to get started.</p>
                    </div>
                  ) : (
                    <div className="links-list">

                      {displayedLinks.map((link) => (
                        <div className="link-item" key={link.short_code}>

                          <div className="link-details">
                            <p className="original-url">
                              {link.original_url}
                            </p>

                            <span className="link-status">
                              {link.is_active ? 'Active' : 'Inactive'}
                            </span>

                            <div className="link-meta">
                              <span>↗ {link.click_count} clicks</span>
                              <a
                                href={getShortLink(link.short_code)}
                                target="_blank"
                                rel="noreferrer"
                                className="short-link"
                              >
                                {getShortLink(link.short_code)}
                              </a>
                            </div>
                          </div>

                          <div className="link-actions">

                            <button
                              type="button"
                              className="copy-btn"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(
                                    getShortLink(link.short_code)
                                  )
                                  setError('')
                                  setSuccessMessage('Link copied! 📋')
                                } catch {
                                  setError('Unable to copy this link.')
                                }
                              }}
                            >
                              Copy
                            </button>

                            {link.can_delete && (
                              <button
                                onClick={() => handleDelete(link.id)}
                                className="delete-btn"
                              >
                                Delete
                              </button>
                            )}

                          </div>
                        </div>
                      ))}

                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="pagination">

                      <button
                        type="button"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(currentPage - 1)}
                      >
                        ←
                      </button>

                      <span>
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        type="button"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(currentPage + 1)}
                      >
                        →
                      </button>

                    </div>
                  )}

                </div>
              </div>

            </div>
          </section>
                  




        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>
          Made with <span>♥</span> by <strong>Chetan</strong>
        </p>
        <small>DocFlow © 2026 · Simple. Fast. Short.</small>
      </footer>

    </div>
  )
}

export default App




































// import { useEffect, useState } from 'react'
// import './App.css'
// // import api from './api'
// import api, { setAuthTokens, clearAuthTokens } from './api'


// function App() {
//   const [url, setUrl] = useState('')
//   const [customAlias, setCustomAlias] = useState('')
//   const [shortUrl, setShortUrl] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')
//   const [successMessage, setSuccessMessage] = useState('')

//   // Login states
//   const [username, setUsername] = useState('')
//   const [password, setPassword] = useState('')
//   const [loginLoading, setLoginLoading] = useState(false)



//   const [accessToken, setAccessToken] = useState(
//     sessionStorage.getItem('accessToken') || ''
//   )
//   const [refreshToken, setRefreshToken] = useState(
//     sessionStorage.getItem('refreshToken') || ''
//   )

//   const [isLoggedIn, setIsLoggedIn] = useState(
//     Boolean(
//       sessionStorage.getItem('accessToken') &&
//       sessionStorage.getItem('refreshToken')
//     )
//   )


//   const [loginError, setLoginError] = useState('')
//   const [myLinks, setMyLinks] = useState([])
//   const [currentPage, setCurrentPage] = useState(1)
//   const [totalCount, setTotalCount] = useState(0)
//   const pageSize = 5
//   const totalPages = Math.ceil(totalCount / pageSize)

//   const totalLinks = totalCount

//   const totalClicks = myLinks.reduce(
//     (total, link) => total + link.click_count,
//     0
//   )




//   // Load user's previously created URLs
//   const loadMyLinks = async (token) => {
//     try {
//       const response = await api.get('/api/urls/', {
//         params: {
//           ordering: '-created_at',
//           page: currentPage,
//           page_size: pageSize,
//         },
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       })

//       setMyLinks(response.data.results || response.data)
//       setTotalCount(response.data.count || 0)
//     } catch (err) {
//       console.error('Unable to load links:', err)
//     }
//   }

//   useEffect(() => {
//     if (isLoggedIn && accessToken) {
//       loadMyLinks(accessToken)
//     }
//   }, [isLoggedIn, accessToken, currentPage])




//   // Login function
//   const handleLogin = async (e) => {
//     e.preventDefault()
//     setLoginError('')
//     setLoginLoading(true)

//     try {
//       const response = await api.post('/api/token/', {
//         username,
//         password,
//       })

//       const token = response.data.access
//       const refresh = response.data.refresh

//       setAccessToken(token)
//       setRefreshToken(refresh)
//       setAuthTokens(token, refresh)
//       setIsLoggedIn(true)
//       setPassword('')
//       await loadMyLinks(token)

//       // setAccessToken(response.data.access)
//       // setIsLoggedIn(true)
//       // setPassword('')
//    } catch (err) {
//     setLoginError(
//       err.response?.data?.detail || 'Invalid username or password'
//     )
//     } finally {
//       setLoginLoading(false)
//     }
//   }


//   // Delete a short URL
    
//   const handleDelete = async (id) => {
//     const confirmed = window.confirm(
//       'Are you sure you want to delete this short URL?'
//     )

//     if (!confirmed) return

//     try {
//       await api.delete(`/api/urls/${id}/`, {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//         },
//       })

//       setSuccessMessage('Short URL deleted successfully!')

//       if (myLinks.length === 1 && currentPage > 1) {
//         setCurrentPage((page) => page - 1)
//       } else {
//         await loadMyLinks(accessToken)
//       }
//     } catch (err) {
//       console.error('Unable to delete URL:', err)
//       setError('Unable to delete this URL. Please try again.')
//     }
//   }







//   // URL shortening function
//   const handleShorten = async (e) => {
//     e.preventDefault()
//     setError('')
//     setSuccessMessage('')
//     setShortUrl('')
    

//     if (!url.trim()) {
//       setError('Please enter a URL')
//       return
//     }

//     try {
//       new URL(url)
//     } catch {
//       setError('Please enter a valid URL including https://')
//       return
//     }

//     setLoading(true)

//     try {
//       const response = await api.post(
//         '/api/urls/',
//         {
//           original_url: url,
//           ...(customAlias.trim() && { short_code: customAlias.trim() }),
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       )

//      setShortUrl(
//         `${api.defaults.baseURL}/${response.data.short_code}/`
//       )
//       setUrl('')
//       setCustomAlias('')
//       setSuccessMessage('Your short URL was created successfully!')
//       await loadMyLinks(accessToken)
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//         'Unable to shorten URL. Please try again.'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Copy short URL
//   const handleCopy = async () => {
//     setError('')
//     setSuccessMessage('')
//     try {
//       await navigator.clipboard.writeText(shortUrl)
//       setSuccessMessage('Short URL copied to clipboard!')
//     } catch {
//       setError('Unable to copy the URL. Please copy it manually.')
//     }
//   }

//   // Logout function
//   const handleLogout = () => {
//     clearAuthTokens()
//     setAccessToken('')
//     setRefreshToken('')
//     setIsLoggedIn(false)
//     setUsername('')
//     setPassword('')
//     setUrl('')
//     setShortUrl('')
//     setError('')
//     setLoginError('')
//   }

//   return (
//     <div className="app">
//       <header className="navbar">
//         <h2>Doc<span>Flow</span></h2>
//         <p>Simple. Fast. Short.</p>
//       </header>

//       <main className="hero">
//         <div className="hero-content">

//           {!isLoggedIn ? (
//             <>
//               <span className="tag">WELCOME TO DOCFLOW</span>

//               <h1>
//                 Your links,
//                 <br />
//                 <span>made simple.</span>
//               </h1>

//               <p className="subtitle">
//                 Login to create and manage your short links.
//               </p>

//               <form onSubmit={handleLogin} className="shorten-form">
//                 <input
//                   type="text"
//                   placeholder="Username"
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   required
//                 />

//                 <input
//                   type="password"
//                   placeholder="Password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />

//                 <button type="submit" disabled={loginLoading}>
//                   {loginLoading ? 'Logging in...' : 'Login'}
//                 </button>
//               </form>

//               {loginError && (
//                 <p className="error">{loginError}</p>
//               )}
//             </>
//           ) : (
//             <>
//               <div className="tag">URL SHORTENER</div>
//               <div className="dashboard-stats">
//                 <div className="stat-card">
//                   <h3>Total Links</h3>
//                   <p>{totalLinks}</p>
//                 </div>

//                 <div className="stat-card">
//                   <h3>Total Clicks</h3>
//                   <p>{totalClicks}</p>
//                 </div>
//               </div>


//               <h1>
//                 Make your links
//                 <br />
//                 <span>short and simple.</span>
//               </h1>

//               <p className="subtitle">
//                 Transform long URLs into short, shareable links in seconds.
//               </p>

//               <form onSubmit={handleShorten} className="shorten-form">
//                 <input
//                   type="url"
//                   placeholder="Paste your long URL here..."
//                   value={url}
//                   onChange={(e) => setUrl(e.target.value)}
//                   required
//                 />
//                 <input
//                   type="text"
//                   value={customAlias}
//                   onChange={(e) => setCustomAlias(e.target.value)}
//                   placeholder="Custom alias (optional)"
//                 />

//                 <button type="submit" disabled={loading}>
//                   {loading ? 'Shortening...' : 'Shorten URL →'}
//                 </button>
//               </form>

//               {error && <p className="error">{error}</p>}
//               {successMessage && (
//                 <p className="success-message">{successMessage}</p>
//               )}

//               {shortUrl && (
//                 <div className="result">
//                   <span>{shortUrl}</span>
//                   <button type="button" onClick={handleCopy}>
//                     Copy
//                   </button>
//                 </div>
//               )}

//               <div className="my-links">
//                 <h2>My Links</h2>

//                 {myLinks.length === 0 ? (
//                   <p>No links created yet.</p>
//                 ) : (
//                   myLinks.map((link) => (
//                     <div className="link-item" key={link.id}>
//                       <div>
//                         <p>{link.original_url}</p>
//                         <a
//                           href={`${api.defaults.baseURL}/${link.short_code}/`}
//                           target="_blank"
//                           rel="noreferrer"
//                         >
//                           {api.defaults.baseURL}/{link.short_code}/
//                         </a>
//                         <small>Clicks: {link.click_count}</small>
//                       </div>

//                       {/* <button
//                         type="button"
//                         onClick={() =>
//                           navigator.clipboard.writeText(
//                             `${api.defaults.baseURL}/${link.short_code}/`
//                           )
//                         }
//                       >
//                         Copy
//                       </button> */}

//                   <div className="link-actions">
//                     <button
//                       type="button"
//                       onClick={() =>
//                         navigator.clipboard.writeText(
//                           `${api.defaults.baseURL}/${link.short_code}/`
//                         )
//                       }
//                     >
//                       Copy
//                     </button>

//                     <button
//                       type="button"
//                       onClick={() => handleDelete(link.id)}
//                       className="delete-btn"
//                     >
//                       Delete
//                     </button>
//                   </div>

//                     </div>
//                   ))
//                 )}
//               </div>

//               {totalPages > 1 && (
//                 <div className="pagination">
//                   <button
//                     type="button"
//                     disabled={currentPage === 1}
//                     onClick={() => setCurrentPage(currentPage - 1)}
//                   >
//                     Previous
//                   </button>

//                   <span>
//                     Page {currentPage} of {totalPages}
//                   </span>

//                   <button
//                     type="button"
//                     disabled={currentPage === totalPages}
//                     onClick={() => setCurrentPage(currentPage + 1)}
//                   >
//                     Next
//                   </button>
//                 </div>
//               )}





//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="logout-btn"
//               >
//                 Logout
//               </button>
//             </>
//           )}

//         </div>
//       </main>

//       <footer>
//         © 2026 DocFlow. All rights reserved.
//       </footer>
//     </div>
//   )
// }

// export default App

