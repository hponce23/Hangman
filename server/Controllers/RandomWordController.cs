using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Threading.Tasks;
using System.Text.Json;

namespace MyBackendApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RandomWordController : ControllerBase
    {
        private readonly HttpClient _httpClient;

        public RandomWordController(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        [HttpGet]
public async Task<IActionResult> GetRandomWord()
{
    var url = "https://random-word-api.vercel.app/api?words=1&minLength=5";
    var response = await _httpClient.GetStringAsync(url);
    var words = JsonSerializer.Deserialize<string[]>(response);

    if (words == null || words.Length == 0)
        return NotFound("No word found.");

    // Ensure the word is at least 5 letters
    var word = words[0];
    if (word.Length < 5)
    {
        // Try fetching again until we get a valid word
        return await GetRandomWord();
    }

    return Ok(new { word = word.ToUpper() });
        }
    }
}
