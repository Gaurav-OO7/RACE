using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using RACE_AWARDS.REPO;
using static RACE_AWARDS.DOTS.DataDto;
using static RACE_AWARDS.DOTS.UserDtos;
using static RACE_AWARDS.DOTS.UserRequest;

namespace RACE_AWARDS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DataController : ControllerBase
    {

        private readonly Data _datarepository;

        public DataController(Data datarepository)
        {
            _datarepository = datarepository;
        }

        [HttpPost("SubmitNomination")]
        public async Task<IActionResult> SubmitNomination(
    [FromBody] AwardNominationRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _datarepository.SubmitNomination(request);

            return Ok(result);
        }

        [HttpGet("GetAllNominations")]
        public async Task<IActionResult> GetAllNominations()
        {
            var result = await _datarepository.GetAllNominations();
            return Ok(result);
        }


        [HttpGet("GetAllNominationsDept")]
        public async Task<IActionResult> GetAllNominationsbydept([FromQuery] string Dept)
        {
            if (string.IsNullOrWhiteSpace(Dept))
            {
                return BadRequest(new Result
                {
                    Success = false,
                    Message = "Department is required."
                });
            }

            var result = await _datarepository.GetAllNominationsbydept(Dept);

            return Ok(result);
        }

        [HttpPost("SubmitBetReview")]
        public async Task<IActionResult> SubmitBetReview([FromBody] BetReviewRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _datarepository.SubmitBetReview(request);

            return Ok(result);
        }

        [HttpPost("SubmitCboReview")]
        public async Task<IActionResult> SubmitCboReview([FromBody] CboReviewRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _datarepository.SubmitCboReview(request);

            return Ok(result);
        }

        [HttpGet("GetDropdown")]
        public async Task<IActionResult> GetDropdown([FromQuery] string type)
        {
            var result = await _datarepository.GetDropdown(type);
            return Ok(result);
        }


        [HttpGet("GetUsers")]
        [ProducesResponseType(typeof(Result), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(Result), StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> GetUsers()
        {
            var result = await _datarepository.GetUsers();
            if (!result.Success)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, result);
            }
            return Ok(result);
        }

        [HttpGet("GetUserById")]
        [ProducesResponseType(typeof(Result), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(Result), StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetUserById([FromQuery] int userId)
        {
            if (userId <= 0)
            {
                return BadRequest(Result.Fail("Invalid User ID."));
            }

            var result = await _datarepository.GetUserById(userId);
            if (!result.Success)
            {
                return NotFound(result);
            }
            return Ok(result);
        }

        [HttpPost("SaveUser")]
        [ProducesResponseType(typeof(Result), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(Result), StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> SaveUser([FromBody] UserRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(Result.Fail("Validation failed.", ModelState));
            }

            var result = await _datarepository.SaveUser(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPut("ResetPassword")]
        [ProducesResponseType(typeof(Result), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(Result), StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(Result.Fail("Validation failed.", ModelState));
            }

            var result = await _datarepository.ResetPassword(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPut("ChangeStatus")]
        [ProducesResponseType(typeof(Result), StatusCodes.Status200OK)]
        [ProducesResponseType(typeof(Result), StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ChangeStatus([FromBody] ChangeStatusRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(Result.Fail("Validation failed.", ModelState));
            }

            var result = await _datarepository.ChangeStatus(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }
    }
}
