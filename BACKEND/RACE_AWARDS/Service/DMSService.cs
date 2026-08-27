using Microsoft.Extensions.Caching.Memory;
//using static HVDS.DTOs;
using Newtonsoft.Json;
using Oracle.ManagedDataAccess.Client;
using System.Net.Http.Headers;
using System.Reflection.Metadata;
using System.Text;
using System.Text.Json;
//using static RACE_AWARDS.DOTS.DataDto;
using static RACE_AWARDS.DOTS.DMSDtos;


namespace TF_APP.Services
{
    public class DMSService
    {
        private readonly IMemoryCache _cache;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly string connectionString;

        public DMSService(IMemoryCache cache, IHttpClientFactory httpClientFactory, IConfiguration configuration)
        {

            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
            _cache = cache;
            connectionString = _configuration.GetConnectionString("dbcs");
            //connectionString = _configuration.GetConnectionString("mobint");
        }

        private async Task<TokenApiResp> dmsToken(string userid)
        {
            try
            {
                TokenApiResp apiResp = new TokenApiResp();

                if (_cache != null && _cache.TryGetValue("DMSAuthResult", out string result))
                {
                    if (_cache.TryGetValue("DMSAuthKey", out string key))
                    {
                        apiResp.result = result;
                        apiResp.key = key;
                        apiResp.IsSuccess = true;
                        return apiResp;
                    }
                }

                var payload = new
                {
                    UserId = userid,
                    Key = "!@B$E$#TF@!",
                    KeySource = "TF_MOBILE",
                    Application = "MOBILE"
                };
                //var httpClient = _httpClientFactory.CreateClient();
                var client = _httpClientFactory.CreateClient("SmsClient");
                var apiUrl = _configuration["DMSApi:TokenAPI"].ToString();

                var json = JsonConvert.SerializeObject(payload);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                client.DefaultRequestHeaders.Accept.Clear();
                client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

                // Make the POST request
                var response = await client.PostAsync(apiUrl, content);
                //var response = await client.PostAsJsonAsync(_configuration["DMSApi:TokenAPI"].ToString(), payload);

                response.EnsureSuccessStatusCode();

                var responseContent = await response.Content.ReadAsStringAsync();

                var jsonDoc = JsonDocument.Parse(responseContent);
                var root = jsonDoc.RootElement;

                if (responseContent != null)
                {
                    if (root.TryGetProperty("Key", out JsonElement keyElement) && root.TryGetProperty("Result", out JsonElement resultElement))
                    {
                        apiResp.key = keyElement.GetString();
                        apiResp.result = resultElement.GetString();
                        if (apiResp.result != null)
                        {
                            apiResp.IsSuccess = true;
                        }


                        //_cache.Set("DMSAuthResult", apiResp.result, TimeSpan.FromHours(1));
                        //_cache.Set("DMSAuthKey", apiResp.key, TimeSpan.FromMinutes(1));

                        return apiResp;
                    }
                    else
                    {
                        apiResp.IsSuccess = false;
                        apiResp.message = "Invalid response format.";
                        return apiResp;
                    }
                }
                else
                {
                    apiResp.IsSuccess = false;
                    apiResp.message = "Api Responded null";
                    return apiResp;
                }
            }
            catch (HttpRequestException ex)
            {
                _cache.Remove("DMSAuthResult");
                _cache.Remove("DMSAuthKey");
                return new TokenApiResp
                {
                    IsSuccess = false,
                    message = ex.Message
                };
            }
            catch (Exception ex)
            {
                return new TokenApiResp
                {
                    IsSuccess = false,
                    message = ex.Message
                };
            }
        }

        public async Task<ApiResp> dmsUploadImage(fileUpload request)
        {
            try
            {
                TokenApiResp tokenresp = await dmsToken(request.UserId ?? "");

                ApiResp res = new ApiResp();
                res.IsSuccess = false;

                if (tokenresp.IsSuccess)
                {
                    var payload = new
                    {
                        TokenKey = tokenresp.key,
                        Cookiee = tokenresp.result,
                        FileInfoDT = request.FileInfoDT,
                        FileName = request.DocumentName
                    };
                    //var client = new HttpClient();
                    var client = _httpClientFactory.CreateClient("SmsClient");

                    var jsonPayload = JsonConvert.SerializeObject(payload);
                    var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                    client.DefaultRequestHeaders.Accept.Clear();
                    client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

                    //var httpClient = _httpClientFactory.CreateClient();

                    string externalApiUrl = _configuration["DMSApi:FileUploadAPI"].ToString();

                    var response = await client.PostAsync(externalApiUrl, content);

                    response.EnsureSuccessStatusCode();

                    var responseContent = await response.Content.ReadAsStringAsync();

                    var jsonDoc = JsonDocument.Parse(responseContent);
                    var root = jsonDoc.RootElement;

                    if (responseContent != null)
                    {
                        if (root.TryGetProperty("Key", out JsonElement keyElement) && root.TryGetProperty("Result", out JsonElement resultElement))
                        {
                            res.data = resultElement.GetString();
                            if (res.data != null)
                            {
                                //Data = await InsertDocumentMappingAsync(fileUpload);
                                res.IsSuccess = true;
                                return res;
                            }
                            res.IsSuccess = true;
                            return res;
                        }
                        else
                        {
                            res.IsSuccess = false;
                            res.message = "Invalid response format.";
                            return res;
                        }
                    }
                    else
                    {
                        res.IsSuccess = false;
                        res.message = "Api Responded null";
                        return res;
                    }
                }
                else
                {
                    res.message = $"Error calling Token API";
                    return res;
                }
            }
            catch (Exception ex)
            {
                ApiResp res = new ApiResp();
                res.IsSuccess = false;
                res.message = ex.Message;
                return res;
            }
        }


        public async Task<ApiResp> DmsUploadImage(DocumentMappingDto request)
        {
            // Initialize response early
            ApiResp res = new ApiResp { IsSuccess = false };

            try
            {
                // 1. Get Token
                TokenApiResp tokenresp = await dmsToken(request.UserId ?? "");

                if (!tokenresp.IsSuccess)
                {
                    res.message = $"Error calling Token API: {tokenresp.message}";
                    return res;
                }

                // 2. Prepare Payload
                var payload = new
                {
                    TokenKey = tokenresp.key,
                    Cookiee = tokenresp.result,
                    FileInfoDT = request.FileInfoDT,
                    FileName = request.DocumentName
                };

                var client = _httpClientFactory.CreateClient("SmsClient");
                var jsonPayload = JsonConvert.SerializeObject(payload);
                var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                // 3. Call External API
                string externalApiUrl = _configuration["DMSApi:FileUploadAPI"]?.ToString();
                var response = await client.PostAsync(externalApiUrl, content);

                if (!response.IsSuccessStatusCode)
                {
                    res.message = $"External API returned error: {response.StatusCode}";
                    return res;
                }

                var responseContent = await response.Content.ReadAsStringAsync();

                // 4. Parse Response
                using (JsonDocument jsonDoc = JsonDocument.Parse(responseContent))
                {
                    var root = jsonDoc.RootElement;

                    if (root.TryGetProperty("Result", out JsonElement resultElement))
                    {
                        // Capture the external ID/Path if needed
                        string externalResult = resultElement.GetString();

                        // reqDocumentId = externalResult;

                        // Database Mapping (if required)
                        // int rowsAffected = await InsertDocumentMappingAsync(
                        //     request.RequestId,
                        //     externalResult,
                        //     request.DocumentName,
                        //     request.DocumentType,
                        //     request.OrderNo,
                        //     request.EntryBy,
                        //     request.AppSource,
                        //     request.Application);

                        res.data = externalResult;
                        res.IsSuccess = true;
                        res.message = "File uploaded successfully.";
                    }
                    else
                    {
                        res.IsSuccess = false;
                        res.message = "File upload failed. 'Result' was not returned by the DMS API.";
                    }
                    
                }
            }
            catch (Exception ex)
            {
                res.IsSuccess = false;
                res.message = $"Internal Error: {ex.Message}";
            }

            return res;
        }

        public async Task<int> InsertDocumentMappingAsync(
            string RequestId,
            string DocumentId,
            string DocumentName,
            string DocumentType,
            string OrderNo,
            string EntryBy,
            string AppSource,
            string Application)
        {
            const string sql = @"
        INSERT INTO DSK_DOCUMENTS_MAPPING 
        (REQUEST_ID, DOCUMENTID, DOCUMENTNAME, DOCUMENTTYPE, ORDER_NO, ENTRY_BY, APP_SOURCE, APPLICATION)
        VALUES (:RequestId, :DocumentId, :DocumentName, :DocumentType, :OrderNo, :EntryBy, :AppSource, :Application)";

            try
            {
                // Ensure connectionString is defined at the class level or passed in
                using (var connection = new OracleConnection(connectionString))
                {
                    await connection.OpenAsync();

                    using (var cmd = new OracleCommand(sql, connection))
                    {
                        cmd.BindByName = true;

                        // Use the method arguments directly. 
                        // We cast to (object) to ensure the null coalescing works with DBNull.Value
                        cmd.Parameters.Add(new OracleParameter("RequestId", (object)RequestId ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("DocumentId", (object)DocumentId ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("DocumentName", (object)DocumentName ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("DocumentType", (object)DocumentType ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("OrderNo", (object)OrderNo ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("EntryBy", (object)EntryBy ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("AppSource", (object)AppSource ?? DBNull.Value));
                        cmd.Parameters.Add(new OracleParameter("Application", (object)Application ?? DBNull.Value));

                        return await cmd.ExecuteNonQueryAsync();
                    }
                }
            }
            catch (OracleException ex)
            {
                // Log: _logger.LogError(ex, "Oracle Error in InsertDocumentMappingAsync");
                throw; // Re-throwing allows the calling method to catch it in its own try-catch
            }
        }


        public async Task<ApiResp> dmsGetImage(getfile request)
        {
            try
            {
                TokenApiResp tokenresp = await dmsToken(request.UserId ?? "");

                ApiResp res = new ApiResp();
                res.IsSuccess = false;

                if (tokenresp.IsSuccess)
                {
                    var payload = new
                    {
                        TokenKey = tokenresp.key,
                        Cookiee = tokenresp.result,
                        UserId = request.UserId,
                        DocumentID = request.DocumentID,
                    };

                    var jsonPayload = System.Text.Json.JsonSerializer.Serialize(payload);
                    var content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                    var httpClient = _httpClientFactory.CreateClient("SmsClient");
                    string externalApiUrl = _configuration["DMSApi:GetImageBase64"].ToString();

                    var response = await httpClient.PostAsync(externalApiUrl, content);

                    response.EnsureSuccessStatusCode();

                    var responseContent = await response.Content.ReadAsStringAsync();

                    var jsonDoc = JsonDocument.Parse(responseContent);
                    var root = jsonDoc.RootElement;

                    if (responseContent != null)
                    {
                        if (root.TryGetProperty("Key", out JsonElement keyElement) && root.TryGetProperty("Result", out JsonElement resultElement))
                        {
                            res.data = resultElement.GetString();
                            res.IsSuccess = true;
                            return res;
                        }
                        else
                        {
                            res.IsSuccess = false;
                            res.message = "Invalid response format.";
                            return res;
                        }
                    }
                    else
                    {
                        res.IsSuccess = false;
                        res.message = "Api Responded null";
                        return res;
                    }
                }
                else
                {
                    res.message = $"Error calling Token API";
                    return res;
                }
            }
            catch (Exception ex)
            {
                ApiResp res = new ApiResp();
                res.IsSuccess = false;
                res.message = ex.Message;
                return res;
            }
        }
    }
}
