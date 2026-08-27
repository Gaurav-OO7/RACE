using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RACE_AWARDS.REPO;
using static RACE_AWARDS.DOTS.UserRequest;

namespace RACE_AWARDS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AUTHController : ControllerBase
    {
        private readonly AUTH _authrepository;

        public AUTHController(AUTH authrepository)
        {
            _authrepository = authrepository;
        }

        [HttpPost("CreateUser")]
        public async Task<IActionResult> CreateUser(CreateUserRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authrepository.CreateUser(request);

            return Ok(result);
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var result = await _authrepository.Login(request);

            return Ok(result);
        }
    }
}
