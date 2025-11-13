# 🔌 API Examples - APEX QUANTUM ULTRA

## Quick Reference

**Base URL**: `http://localhost:8000`
**WebSocket**: `ws://localhost:8765`

---

## 🐍 Python Examples

### Get Market Prices
```python
import requests

response = requests.get('http://localhost:8000/api/v1/market/prices')
data = response.json()
print(f"BTC Price: ${data['prices']['BTC']['price']}")
```

### Get Ticker from MEXC
```python
import requests

response = requests.get('http://localhost:8000/api/v1/exchange/mexc/ticker/BTCUSDT')
ticker = response.json()
print(f"BTC: ${ticker['price']} ({ticker['change_24h']}%)")
```

### Place Order
```python
import requests

order_data = {
    "exchange": "mexc",
    "symbol": "BTCUSDT",
    "side": "buy",
    "type": "limit",
    "amount": 0.001,
    "price": 100000
}

response = requests.post(
    'http://localhost:8000/api/v1/order/place',
    json=order_data
)
result = response.json()
print(result)
```

### WebSocket Connection
```python
import asyncio
import websockets
import json

async def connect():
    async with websockets.connect('ws://localhost:8765') as websocket:
        while True:
            message = await websocket.recv()
            data = json.loads(message)
            print(f"Update: {data}")

asyncio.run(connect())
```

---

## 🌐 JavaScript Examples

### Get Market Prices
```javascript
fetch('http://localhost:8000/api/v1/market/prices')
    .then(response => response.json())
    .then(data => {
        console.log(`BTC Price: $${data.prices.BTC.price}`);
    });
```

### Get Ticker
```javascript
async function getTicker(exchange, symbol) {
    const response = await fetch(
        `http://localhost:8000/api/v1/exchange/${exchange}/ticker/${symbol}`
    );
    return await response.json();
}

// Usage
const btc = await getTicker('mexc', 'BTCUSDT');
console.log(`BTC: $${btc.price}`);
```

### Place Order
```javascript
async function placeOrder(orderData) {
    const response = await fetch('http://localhost:8000/api/v1/order/place', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
    });
    return await response.json();
}

// Usage
const order = await placeOrder({
    exchange: 'mexc',
    symbol: 'BTCUSDT',
    side: 'buy',
    type: 'limit',
    amount: 0.001,
    price: 100000
});
```

### WebSocket Connection
```javascript
const ws = new WebSocket('ws://localhost:8765');

ws.onopen = () => {
    console.log('Connected');
};

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('Update:', data);
};

ws.onerror = (error) => {
    console.error('Error:', error);
};
```

---

## 🔧 cURL Examples

### Get Health Status
```bash
curl http://localhost:8000/health
```

### Get Market Prices
```bash
curl http://localhost:8000/api/v1/market/prices
```

### Get Specific Prices
```bash
curl "http://localhost:8000/api/v1/market/prices?symbols=BTCUSDT,ETHUSDT"
```

### Get Available Exchanges
```bash
curl http://localhost:8000/api/v1/exchanges
```

### Get Ticker
```bash
curl http://localhost:8000/api/v1/exchange/mexc/ticker/BTCUSDT
```

### Get Orderbook
```bash
curl "http://localhost:8000/api/v1/exchange/mexc/orderbook/BTCUSDT?limit=10"
```

### Get Balance
```bash
curl http://localhost:8000/api/v1/exchange/mexc/balance
```

### Get Markets
```bash
curl http://localhost:8000/api/v1/exchange/mexc/markets
```

### Get OHLCV Data
```bash
curl "http://localhost:8000/api/v1/exchange/mexc/ohlcv/BTCUSDT?timeframe=1h&limit=100"
```

### Place Order
```bash
curl -X POST http://localhost:8000/api/v1/order/place \
  -H "Content-Type: application/json" \
  -d '{
    "exchange": "mexc",
    "symbol": "BTCUSDT",
    "side": "buy",
    "type": "limit",
    "amount": 0.001,
    "price": 100000
  }'
```

### Score Token
```bash
curl -X POST http://localhost:8000/api/v1/score/token \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "BTC",
    "chain": "ethereum"
  }'
```

### Get Top Tokens
```bash
curl "http://localhost:8000/api/v1/tokens/top?limit=10"
```

### Analyze Whale
```bash
curl -X POST http://localhost:8000/api/v1/whale/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "address": "0x...",
    "chain": "ethereum"
  }'
```

### Get Whale Alerts
```bash
curl "http://localhost:8000/api/v1/whale/alerts?limit=10"
```

### Get MEV Opportunities
```bash
curl "http://localhost:8000/api/v1/mev/opportunities?limit=10"
```

### Get Portfolio Summary
```bash
curl http://localhost:8000/api/v1/portfolio/summary
```

### Get Dashboard Data
```bash
curl http://localhost:8000/api/v1/analytics/dashboard
```

---

## 🦀 Rust Example

```rust
use reqwest;
use serde_json::Value;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let response = reqwest::get("http://localhost:8000/api/v1/market/prices")
        .await?
        .json::<Value>()
        .await?;
    
    println!("BTC Price: {}", response["prices"]["BTC"]["price"]);
    Ok(())
}
```

---

## 🔵 Go Example

```go
package main

import (
    "encoding/json"
    "fmt"
    "io/ioutil"
    "net/http"
)

type PriceResponse struct {
    Prices map[string]struct {
        Price     float64 `json:"price"`
        Change24h float64 `json:"change_24h"`
    } `json:"prices"`
}

func main() {
    resp, err := http.Get("http://localhost:8000/api/v1/market/prices")
    if err != nil {
        panic(err)
    }
    defer resp.Body.Close()

    body, _ := ioutil.ReadAll(resp.Body)
    
    var data PriceResponse
    json.Unmarshal(body, &data)
    
    fmt.Printf("BTC Price: $%.2f\n", data.Prices["BTC"].Price)
}
```

---

## 💎 Ruby Example

```ruby
require 'net/http'
require 'json'

uri = URI('http://localhost:8000/api/v1/market/prices')
response = Net::HTTP.get(uri)
data = JSON.parse(response)

puts "BTC Price: $#{data['prices']['BTC']['price']}"
```

---

## ☕ Java Example

```java
import java.net.http.*;
import java.net.URI;
import com.google.gson.*;

public class ApexAPI {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8000/api/v1/market/prices"))
            .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        
        JsonObject json = JsonParser.parseString(response.body()).getAsJsonObject();
        JsonObject btc = json.getAsJsonObject("prices").getAsJsonObject("BTC");
        
        System.out.println("BTC Price: $" + btc.get("price").getAsDouble());
    }
}
```

---

## 🔷 C# Example

```csharp
using System;
using System.Net.Http;
using System.Threading.Tasks;
using Newtonsoft.Json.Linq;

class Program
{
    static async Task Main()
    {
        using var client = new HttpClient();
        var response = await client.GetStringAsync(
            "http://localhost:8000/api/v1/market/prices"
        );
        
        var data = JObject.Parse(response);
        var btcPrice = data["prices"]["BTC"]["price"];
        
        Console.WriteLine($"BTC Price: ${btcPrice}");
    }
}
```

---

## 🐘 PHP Example

```php
<?php
$response = file_get_contents('http://localhost:8000/api/v1/market/prices');
$data = json_decode($response, true);

echo "BTC Price: $" . $data['prices']['BTC']['price'] . "\n";
?>
```

---

## 🔴 Swift Example

```swift
import Foundation

let url = URL(string: "http://localhost:8000/api/v1/market/prices")!
let task = URLSession.shared.dataTask(with: url) { data, response, error in
    if let data = data {
        let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        if let prices = json?["prices"] as? [String: Any],
           let btc = prices["BTC"] as? [String: Any],
           let price = btc["price"] as? Double {
            print("BTC Price: $\(price)")
        }
    }
}
task.resume()
```

---

## 📱 React Native Example

```javascript
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';

function PriceDisplay() {
    const [price, setPrice] = useState(null);
    
    useEffect(() => {
        fetch('http://localhost:8000/api/v1/market/prices')
            .then(response => response.json())
            .then(data => {
                setPrice(data.prices.BTC.price);
            });
    }, []);
    
    return (
        <View>
            <Text>BTC Price: ${price}</Text>
        </View>
    );
}
```

---

## 🎯 Common Patterns

### Error Handling
```javascript
async function safeAPICall(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
}
```

### Rate Limiting
```javascript
class RateLimiter {
    constructor(maxRequests, timeWindow) {
        this.maxRequests = maxRequests;
        this.timeWindow = timeWindow;
        this.requests = [];
    }
    
    async execute(fn) {
        const now = Date.now();
        this.requests = this.requests.filter(
            time => now - time < this.timeWindow
        );
        
        if (this.requests.length >= this.maxRequests) {
            const waitTime = this.timeWindow - (now - this.requests[0]);
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }
        
        this.requests.push(Date.now());
        return await fn();
    }
}

// Usage
const limiter = new RateLimiter(10, 1000); // 10 requests per second
await limiter.execute(() => fetch('http://localhost:8000/api/v1/market/prices'));
```

### Retry Logic
```javascript
async function fetchWithRetry(url, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url);
            return await response.json();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
    }
}
```

---

## 📊 Response Formats

### Success Response
```json
{
    "success": true,
    "data": {...},
    "timestamp": "2025-11-12T20:00:00"
}
```

### Error Response
```json
{
    "detail": "Error message",
    "status_code": 400
}
```

---

## 🔗 Useful Links

- **API Documentation**: http://localhost:8000/docs
- **OpenAPI Spec**: http://localhost:8000/openapi.json
- **Health Check**: http://localhost:8000/health

---

*For more examples, see `design/api-examples.js`*
