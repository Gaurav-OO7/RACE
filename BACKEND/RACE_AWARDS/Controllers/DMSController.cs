using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using TF_APP.Services;
using static RACE_AWARDS.DOTS.DMSDtos;

namespace RACE_AWARDS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DMSController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly string connectionString;
        private readonly DMSService _dmsService;
        //private readonly AppDbContext _testDbContext;
        private readonly string _DBSchema;

        public DMSController(IHttpClientFactory httpClientFactory, DMSService dmsService, IConfiguration configuration)
        {
            _httpClientFactory = httpClientFactory;
            _dmsService = dmsService;
            //_testDbContext = testDbContext;

            // 1. Assign the parameter 'configuration' to the field '_configuration'
            _configuration = configuration;

            // 2. Use the parameter 'configuration' to get the connection string
            connectionString = _configuration.GetConnectionString("dbcs");
            //connectionString = AesEncryption.Decrypt(configuration.GetConnectionString("mobapp")) ?? "";

            // 3. Now you can safely use '_configuration'
            _DBSchema = _configuration["DBSchema"] ?? "";
        }

        // ... Rest of your API methods ...


        [HttpPost("FILE_UPLOAD_DMS")]
        //[Authorize]
        public async Task<IActionResult> UploadFile([FromBody] DocumentMappingDto request)
        {
            try
            {
                //var userId = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "userId")?.Value;
                //if (string.IsNullOrWhiteSpace(request.UserId) || userId != request.UserId)
                //{
                //    return Unauthorized();
                //}

                if (request == null || string.IsNullOrEmpty(request.FileInfoDT) || string.IsNullOrEmpty(request.DocumentName))
                {
                    return BadRequest("Invalid request payload.");
                }

                DocumentMappingDto tempdata = new DocumentMappingDto();
                tempdata.FileInfoDT = request.FileInfoDT;
                tempdata.UserId = request.UserId;
                tempdata.DocumentName = request.DocumentName;
                ApiResp resp = await _dmsService.DmsUploadImage(request);
                if (resp.IsSuccess)
                {
                    return StatusCode(200, new { success = true, resp.data, message = "Image Saved successfully!" });
                }
                else
                {
                    return StatusCode(500, new { success = false, message = resp.message });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = $"Error inserting data: {ex.Message}" });
            }
        }

        [HttpGet("GetDMSImageBase64")]
        //[Authorize]
        public async Task<IActionResult> GetDMSImageBase64(string DocumentID)
        {
            try
            {
                var userId = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "userId")?.Value;

                if (string.IsNullOrEmpty(DocumentID))
                {
                    return BadRequest("Invalid request payload.");
                }

                getfile tempdata = new getfile();
                tempdata.DocumentID = DocumentID;
                tempdata.UserId = userId;
                ApiResp resp = await _dmsService.dmsGetImage(tempdata);
                if (resp.IsSuccess)
                {
                    Response.Headers["Cache-Control"] = "public,max-age=1800";
                    return Ok(new { success = true, data = resp.data, message = "Docuemnt fetched successfully!" });
                }
                else
                {
                    return StatusCode(500, new { message = resp.message, success = false, data = "" });
                }
            }
            catch (HttpRequestException e)
            {
                string? userId = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "userId")?.Value;
                return StatusCode(500, new { message = $"Error fetching token: {e.Message}" });
            }
        }

        //[HttpPost("InsertDocumentMapping")]
        ////[Authorize]
        //public async Task<IActionResult> InsertDocumentMapping([FromBody] DocumentMappingDto dto)
        //{
        //    try
        //    {
        //        // 1. Validation
        //        if (dto == null ||
        //            string.IsNullOrWhiteSpace(dto.DocumentId) ||
        //            string.IsNullOrWhiteSpace(dto.RequestId))
        //        {
        //            return BadRequest("Missing required fields.");
        //        }

        //        //var UserId = AesEncryption.Decrypt(dto.UserId);

        //        //var userIdFromToken = HttpContext.User.Claims.FirstOrDefault(c => c.Type == "userId")?.Value;
        //        //if (userIdFromToken == null)
        //        //{
        //        //    return Unauthorized("User ID not found in token.");
        //        //}
        //        //if (!string.Equals(dto.UserId, userIdFromToken, StringComparison.OrdinalIgnoreCase))
        //        //{
        //        //    return Unauthorized("User ID in token does not match User ID in request.");
        //        //}


        //        // 3. Define SQL
        //        string sql = @"
        //            INSERT INTO DSK_DOCUMENTS_MAPPING 
        //            (REQUEST_ID, DOCUMENTID, DOCUMENTNAME, DOCUMENTTYPE, ORDER_NO, ENTRY_BY, APP_SOURCE, APPLICATION)
        //            VALUES (:RequestId, :DocumentId, :DocumentName, :DocumentType, :OrderNo, :EntryBy, :AppSource, :Application)";

        //        // 4. Execute Database Command
        //        using (OracleConnection connection = new OracleConnection(connectionString))
        //        {
        //            await connection.OpenAsync();

        //            using (OracleCommand cmd = new OracleCommand(sql, connection))
        //            {
        //                // IMPORTANT: Oracle parameters work best when BindByName is true
        //                cmd.BindByName = true;

        //                cmd.Parameters.Add(new OracleParameter("RequestId", dto.RequestId));
        //                cmd.Parameters.Add(new OracleParameter("DocumentId", dto.DocumentId));
        //                cmd.Parameters.Add(new OracleParameter("DocumentName", dto.DocumentName ?? (object)DBNull.Value));
        //                cmd.Parameters.Add(new OracleParameter("DocumentType", dto.DocumentType ?? (object)DBNull.Value));
        //                cmd.Parameters.Add(new OracleParameter("OrderNo", dto.OrderNo ?? (object)DBNull.Value));
        //                cmd.Parameters.Add(new OracleParameter("EntryBy", dto.EntryBy ?? (object)DBNull.Value));
        //                cmd.Parameters.Add(new OracleParameter("AppSource", dto.AppSource ?? (object)DBNull.Value));
        //                cmd.Parameters.Add(new OracleParameter("Application", dto.Application ?? (object)DBNull.Value));

        //                // This was missing in your code:
        //                await cmd.ExecuteNonQueryAsync();
        //            }
        //        }

        //        return Ok(new { success = true, message = "Data inserted successfully" });
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, new { success = false, message = $"Error inserting data: {ex.Message}" });
        //    }
        //}
    }
}
