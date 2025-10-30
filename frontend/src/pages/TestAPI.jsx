import React, { useState, useEffect } from 'react'

const TestAPI = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    testAPI()
  }, [])

  const testAPI = async () => {
    try {
      setLoading(true)
      
      // Test health endpoint
      const healthResponse = await fetch('http://localhost:3000/health')
      const healthData = await healthResponse.json()
      console.log('Health check:', healthData)
      
      // Test tournaments endpoint
      const tournamentsResponse = await fetch('http://localhost:3000/api/tournaments')
      const tournamentsData = await tournamentsResponse.json()
      console.log('Tournaments data:', tournamentsData)
      
      setData({
        health: healthData,
        tournaments: tournamentsData
      })
    } catch (err) {
      console.error('API test error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-white">Testing API connection...</div>
  if (error) return <div className="text-red-400">Error: {error}</div>

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-white mb-6">API Test Results</h1>
      
      <div className="bg-gray-800 rounded-lg p-4 mb-4">
        <h2 className="text-lg font-semibold text-green-400 mb-2">Health Check</h2>
        <pre className="text-sm text-gray-300 bg-gray-900 p-2 rounded">
          {JSON.stringify(data?.health, null, 2)}
        </pre>
      </div>
      
      <div className="bg-gray-800 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-blue-400 mb-2">Tournaments ({data?.tournaments?.length || 0})</h2>
        <pre className="text-sm text-gray-300 bg-gray-900 p-2 rounded max-h-96 overflow-y-auto">
          {JSON.stringify(data?.tournaments, null, 2)}
        </pre>
      </div>
      
      <button
        onClick={testAPI}
        className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
      >
        Refresh Test
      </button>
    </div>
  )
}

export default TestAPI
