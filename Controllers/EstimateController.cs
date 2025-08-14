using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace ScopeSense.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class EstimateController : ControllerBase
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;

        public EstimateController(IConfiguration config)
        {
            _httpClient = new HttpClient();
            _config = config;
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] ProjectDescription request)
        {
            if (string.IsNullOrWhiteSpace(request.Description))
                return BadRequest(new { error = "Description is required" });

            var prompt = $@"
You are a senior software project estimator.
Given the following project description, break it down into:
1. Key development tasks
2. Estimated time to complete (in weeks or hours)
3. Required team roles
4. Assumptions made
5. Potential technical risks
Return only valid JSON in this exact format with no extra text or markdown: {{ ""tasks"":[], ""time_estimate"":"""", ""roles"":[], ""assumptions"":[], ""risks"":[] }}
Description: ""{request.Description}""
";

            _httpClient.DefaultRequestHeaders.Authorization =
                new AuthenticationHeaderValue("Bearer", _config["OpenAI:ApiKey"]);

            var body = new
            {
                model = "gpt-4o-mini",
                messages = new[]
                {
                    new { role = "user", content = prompt }
                },
                temperature = 0.2
            };

            var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);

            if (!response.IsSuccessStatusCode)
                return StatusCode((int)response.StatusCode, await response.Content.ReadAsStringAsync());

            var result = await response.Content.ReadAsStringAsync();
            var jsonDoc = JsonDocument.Parse(result);
            var message = jsonDoc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            var parsedJson = JsonSerializer.Deserialize<object>(message);
            return Ok(parsedJson);
        }
    }

    public class ProjectDescription
    {
        public string? Description { get; set; }
    }
}
