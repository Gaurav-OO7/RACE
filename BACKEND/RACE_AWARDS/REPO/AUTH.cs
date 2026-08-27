using BCrypt.Net;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.Extensions.Configuration;
using Oracle.ManagedDataAccess.Client;
using static RACE_AWARDS.DOTS.UserRequest;

namespace RACE_AWARDS.REPO
{
    public class AUTH
    {

        private readonly IConfiguration _configuration;

        public AUTH(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<ApiResponse> CreateUser(CreateUserRequest request)
        {
            try
            {
                using OracleConnection conn = new OracleConnection(
                    _configuration.GetConnectionString("dbcs"));

                await conn.OpenAsync();

                // Check Employee No
                string checkQuery = @"SELECT COUNT(*) 
                                  FROM USER_MASTER
                                  WHERE EMPLOYEE_NO = :EMPLOYEE_NO";

                using OracleCommand checkCmd = new OracleCommand(checkQuery, conn);

                checkCmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = request.EmployeeNo;

                int count = Convert.ToInt32(await checkCmd.ExecuteScalarAsync());

                if (count > 0)
                {
                    return new ApiResponse
                    {
                        Success = false,
                        Message = "Employee already exists."
                    };
                }

                //string passwordHash = BCrypt.HashPassword(request.Password);
                string passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

                string insertQuery = @"
INSERT INTO RACE_USER_MASTER
(
EMPLOYEE_NO,
EMPLOYEE_NAME,
EMAIL,
MOBILE_NO,
PASSWORD_HASH,
ROLE,
DEPARTMENT,
DESIGNATION,
EMPLOYEE_TYPE,
COMPANY,
IS_ACTIVE,
CREATED_DATE
)
VALUES
(
:EMPLOYEE_NO,
:EMPLOYEE_NAME,
:EMAIL,
:MOBILE_NO,
:PASSWORD_HASH,
:ROLE,
:DEPARTMENT,
:DESIGNATION,
:EMPLOYEE_TYPE,
:COMPANY,
'Y',
SYSDATE
)";

                using OracleCommand cmd = new OracleCommand(insertQuery, conn);

                cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = request.EmployeeNo;
                cmd.Parameters.Add("EMPLOYEE_NAME", OracleDbType.Varchar2).Value = request.EmployeeName;
                cmd.Parameters.Add("EMAIL", OracleDbType.Varchar2).Value = request.Email;
                cmd.Parameters.Add("MOBILE_NO", OracleDbType.Varchar2).Value = request.MobileNo;
                cmd.Parameters.Add("PASSWORD_HASH", OracleDbType.Varchar2).Value = passwordHash;
                cmd.Parameters.Add("ROLE", OracleDbType.Varchar2).Value = request.Role;
                cmd.Parameters.Add("DEPARTMENT", OracleDbType.Varchar2).Value = request.Department;
                cmd.Parameters.Add("DESIGNATION", OracleDbType.Varchar2).Value = request.Designation;
                cmd.Parameters.Add("EMPLOYEE_TYPE", OracleDbType.Varchar2).Value = request.EmployeeType;
                cmd.Parameters.Add("COMPANY", OracleDbType.Varchar2).Value = request.Company;

                await cmd.ExecuteNonQueryAsync();

                return new ApiResponse
                {
                    Success = true,
                    Message = "User created successfully."
                };
            }
            catch (Exception ex)
            {
                return new ApiResponse
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }


        //        public async Task<LoginResponse> Login(DOTS.UserRequest.LoginRequest request)
        //        {
        //            using OracleConnection conn =
        //                new OracleConnection(_configuration.GetConnectionString("dbcs"));

        //            await conn.OpenAsync();

        //            string query = @"
        //SELECT
        //USER_ID,
        //EMPLOYEE_NO,
        //EMPLOYEE_NAME,
        //PASSWORD_HASH,
        //ROLE,
        //DEPARTMENT,
        //DESIGNATION,
        //IS_ACTIVE
        //FROM RACE_USER_MASTER
        //WHERE EMPLOYEE_NO=:EMPLOYEE_NO";

        //            using OracleCommand cmd = new(query, conn);

        //            cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = request.EmployeeNo;

        //            using OracleDataReader reader = await cmd.ExecuteReaderAsync();

        //            if (!reader.Read())
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "Invalid Employee No or Password."
        //                };
        //            }

        //            string passwordHash = reader["PASSWORD_HASH"].ToString();

        //            bool validPassword =
        //                BCrypt.Net.BCrypt.Verify(request.Password, passwordHash);

        //            if (!validPassword)
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "Invalid Employee No or Password."
        //                };
        //            }

        //            if (reader["IS_ACTIVE"].ToString() != "Y")
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "User is inactive."
        //                };
        //            }

        //            //string token = GenerateJwtToken(
        //            //    reader["EMPLOYEE_NO"].ToString(),
        //            //    reader["ROLE"].ToString());

        //            return new LoginResponse
        //            {
        //                Success = true,
        //                Message = "Login Successful",

        //                User = new UserInfo
        //                {
        //                    UserId = Convert.ToDecimal(reader["USER_ID"]),
        //                    EmployeeNo = reader["EMPLOYEE_NO"].ToString(),
        //                    EmployeeName = reader["EMPLOYEE_NAME"].ToString(),
        //                    Role = reader["ROLE"].ToString(),
        //                    Department = reader["DEPARTMENT"].ToString(),
        //                    Designation = reader["DESIGNATION"].ToString()
        //                }


        //            };
        //        }


        //        public async Task<LoginResponse> Login(DOTS.UserRequest.LoginRequest request)
        //        {
        //            using OracleConnection conn =
        //                new OracleConnection(_configuration.GetConnectionString("dbcs"));

        //            await conn.OpenAsync();

        //            string query = @"
        //SELECT
        //    USER_ID,
        //    EMPLOYEE_NO,
        //    EMPLOYEE_NAME,
        //    PASSWORD_HASH,
        //    ROLE,
        //    DEPARTMENT,
        //    DESIGNATION,
        //    IS_ACTIVE
        //FROM MOBAPP.RACE_USER_MASTER
        //WHERE EMPLOYEE_NO = :EMPLOYEE_NO";

        //            using OracleCommand cmd = new(query, conn);

        //            cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = request.EmployeeNo;

        //            using OracleDataReader reader = await cmd.ExecuteReaderAsync();

        //            if (!await reader.ReadAsync())
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "Invalid Employee No or Password."
        //                };
        //            }

        //            string passwordHash = reader["PASSWORD_HASH"]?.ToString() ?? "";

        //            bool validPassword = BCrypt.Net.BCrypt.Verify(request.Password, passwordHash);

        //            if (!validPassword)
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "Invalid Employee No or Password."
        //                };
        //            }

        //            if (reader["IS_ACTIVE"]?.ToString() != "Y")
        //            {
        //                return new LoginResponse
        //                {
        //                    Success = false,
        //                    Message = "User is inactive."
        //                };
        //            }

        //            //---------------------------------------------------
        //            // Fetch Role Pages
        //            //---------------------------------------------------

        //            List<PageRights> pageRights = new();

        //            string pageQuery = @"
        //SELECT
        //    PAGE_NAME,
        //    PAGE_URL
        //FROM MOBAPP.ROLE_MASTER
        //WHERE ROLE_NAME = :ROLE_NAME
        //AND IS_ACTIVE='Y'
        //ORDER BY DISPLAY_ORDER";

        //            using OracleCommand pageCmd = new(pageQuery, conn);

        //            pageCmd.Parameters.Add("ROLE_NAME", OracleDbType.Varchar2).Value =
        //                reader["ROLE"].ToString();

        //            using OracleDataReader pageReader =
        //                await pageCmd.ExecuteReaderAsync();

        //            while (await pageReader.ReadAsync())
        //            {
        //                pageRights.Add(new PageRights
        //                {
        //                    PageName = pageReader["PAGE_NAME"]?.ToString() ?? "",
        //                    PageUrl = pageReader["PAGE_URL"]?.ToString() ?? ""
        //                });
        //            }

        //            //---------------------------------------------------
        //            // Return Response
        //            //---------------------------------------------------

        //            return new LoginResponse
        //            {
        //                Success = true,
        //                Message = "Login Successful",

        //                User = new UserInfo
        //                {
        //                    UserId = Convert.ToDecimal(reader["USER_ID"]),
        //                    EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
        //                    EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
        //                    Role = reader["ROLE"]?.ToString(),
        //                    Department = reader["DEPARTMENT"]?.ToString(),
        //                    Designation = reader["DESIGNATION"]?.ToString()
        //                },

        //                PageRights = pageRights

        //                //Token = GenerateJwtToken(...)
        //            };
        //        }


        public async Task<LoginResponse> Login(DOTS.UserRequest.LoginRequest request)
        {
            using OracleConnection conn =
                new OracleConnection(_configuration.GetConnectionString("dbcs"));

            await conn.OpenAsync();

            string query = @"
SELECT
    USER_ID,
    EMPLOYEE_NO,
    EMPLOYEE_NAME,
    PASSWORD_HASH,
    ROLE,
    DEPARTMENT,
    DESIGNATION,
    IS_ACTIVE
FROM MOBAPP.RACE_USER_MASTER
WHERE EMPLOYEE_NO = :EMPLOYEE_NO";

            using OracleCommand cmd = new(query, conn);
            cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = request.EmployeeNo;

            using OracleDataReader reader = await cmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return new LoginResponse
                {
                    Success = false,
                    Message = "Invalid Employee No or Password."
                };
            }

            string passwordHash = reader["PASSWORD_HASH"]?.ToString() ?? "";

            bool validPassword = BCrypt.Net.BCrypt.Verify(request.Password, passwordHash);

            if (!validPassword)
            {
                return new LoginResponse
                {
                    Success = false,
                    Message = "Invalid Employee No or Password."
                };
            }

            if (reader["IS_ACTIVE"]?.ToString() != "Y")
            {
                return new LoginResponse
                {
                    Success = false,
                    Message = "User is inactive."
                };
            }

            string userRole = reader["ROLE"]?.ToString() ?? "";

            //---------------------------------------------------
            // Fetch Role Pages from RACE_ROLE_MAPPING & RACE_COMMON_DROPDOWN_MASTER
            //---------------------------------------------------

            List<PageRights> pageRights = new();

            string pageQuery = @"
SELECT 
    d.DISPLAY_TEXT AS PAGE_NAME,
    d.VALUE        AS PAGE_URL
FROM MOBAPP.RACE_ROLE_MAPPING rm
INNER JOIN MOBAPP.RACE_COMMON_DROPDOWN_MASTER d 
    ON rm.PAGE_ID = d.ID
WHERE rm.ROLE_NAME = :ROLE_NAME
  AND rm.IS_ACTIVE = 'Y'
ORDER BY d.SORT_ORDER";

            using OracleCommand pageCmd = new(pageQuery, conn);
            pageCmd.Parameters.Add("ROLE_NAME", OracleDbType.Varchar2).Value = userRole;

            using OracleDataReader pageReader = await pageCmd.ExecuteReaderAsync();

            while (await pageReader.ReadAsync())
            {
                pageRights.Add(new PageRights
                {
                    PageName = pageReader["PAGE_NAME"]?.ToString() ?? "",
                    PageUrl = pageReader["PAGE_URL"]?.ToString() ?? ""
                });
            }

            //---------------------------------------------------
            // Return Response
            //---------------------------------------------------

            return new LoginResponse
            {
                Success = true,
                Message = "Login Successful",

                User = new UserInfo
                {
                    UserId = Convert.ToDecimal(reader["USER_ID"]),
                    EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
                    EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
                    Role = userRole,
                    Department = reader["DEPARTMENT"]?.ToString(),
                    Designation = reader["DESIGNATION"]?.ToString()
                },

                PageRights = pageRights

                //Token = GenerateJwtToken(...)
            };
        }
    }
}
