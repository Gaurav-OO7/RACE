using Microsoft.AspNetCore.Identity.Data;
using Oracle.ManagedDataAccess.Client;
using RACE_AWARDS.DOTS;
using System.Data;
using static RACE_AWARDS.DOTS.DataDto;
using static RACE_AWARDS.DOTS.UserDtos;
using static RACE_AWARDS.DOTS.UserRequest;
using ResetPasswordRequest = RACE_AWARDS.DOTS.UserDtos.ResetPasswordRequest;
using UserRequest = RACE_AWARDS.DOTS.UserDtos.UserRequest;

namespace RACE_AWARDS.REPO
{
    public class Data
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;

        public Data(IConfiguration configuration)
        {
            _configuration = configuration;
            _connectionString = configuration.GetConnectionString("dbcs")
                ?? throw new ArgumentNullException(nameof(configuration), "OracleDbConnection string is missing.");
        }

        //        public async Task<Result> SubmitNomination(AwardNominationRequest request)
        //        {
        //            Result result = new Result();

        //            try
        //            {
        //                using OracleConnection conn =
        //                    new OracleConnection(_configuration.GetConnectionString("dbcs"));

        //                await conn.OpenAsync();

        //                string sql = @"
        //INSERT INTO MOBAPP.AWARD_NOMINATION
        //(
        //CATEGORY,
        //EMPLOYEE_NO,
        //EMPLOYEE_NAME,
        //DESIGNATION,
        //DEPARTMENT,
        //EMAIL,
        //CONTACT_NO,
        //USER_ID,
        //FY,
        //QUARTER,
        //STATUS,
        //CREATED_DATE,
        //INITIATIVE,
        //IMPACT_AREA,
        //START_DATE,
        //COMPLETION_DATE,
        //PROBLEM_DESCRIPTION,
        //SOLUTION_IMPLEMENTED,
        //COST_INCURRED,
        //TANGIBLE_BENEFITS,
        //SUPPORTING_ATTACHMENT_USER,
        //MENTORING_OBJECTIVES,
        //INTELLECTUAL_SUPPORT,
        //MENTEE_FEEDBACK,
        //U_ID,
        //VENDOR_NAME,
        //OUTSTANDING_DELIVERABLES,
        //DEPARTMENT_IMPACT,
        //TEAM_NAME,
        //PROJECT_TITLE,
        //PROJECT_DESCRIPTION,
        //PROJECT_COST,
        //NOMINATED_BY_EMP_NO,
        //NOMINATED_BY_NAME,
        //NOMINATED_BY_DESIGNATION,
        //APPROVED_BY_EMP_NO,
        //APPROVED_BY_NAME,
        //APPROVED_BY_DESIGNATION,
        //HOD_REMARKS,
        //SUPPORTING_ATTACHMENT_HOD,
        //CREATED_BY,
        //IS_ACTIVE
        //)
        //VALUES
        //(
        //:CATEGORY,
        //:EMPLOYEE_NO,
        //:EMPLOYEE_NAME,
        //:DESIGNATION,
        //:DEPARTMENT,
        //:EMAIL,
        //:CONTACT_NO,
        //:USER_ID,
        //:FY,
        //:QUARTER,
        //'Submitted',
        //SYSDATE,
        //:INITIATIVE,
        //:IMPACT_AREA,
        //:START_DATE,
        //:COMPLETION_DATE,
        //:PROBLEM_DESCRIPTION,
        //:SOLUTION_IMPLEMENTED,
        //:COST_INCURRED,
        //:TANGIBLE_BENEFITS,
        //:SUPPORTING_ATTACHMENT_USER,
        //:MENTORING_OBJECTIVES,
        //:INTELLECTUAL_SUPPORT,
        //:MENTEE_FEEDBACK,
        //:U_ID,
        //:VENDOR_NAME,
        //:OUTSTANDING_DELIVERABLES,
        //:DEPARTMENT_IMPACT,
        //:TEAM_NAME,
        //:PROJECT_TITLE,
        //:PROJECT_DESCRIPTION,
        //:PROJECT_COST,
        //:NOMINATED_BY_EMP_NO,
        //:NOMINATED_BY_NAME,
        //:NOMINATED_BY_DESIGNATION,
        //:APPROVED_BY_EMP_NO,
        //:APPROVED_BY_NAME,
        //:APPROVED_BY_DESIGNATION,
        //:HOD_REMARKS,
        //:SUPPORTING_ATTACHMENT_HOD,
        //:CREATED_BY,
        //'Y'
        //)";

        //                using OracleCommand cmd = new OracleCommand(sql, conn);

        //                cmd.BindByName = true;

        //                cmd.Parameters.Add("CATEGORY", OracleDbType.Varchar2).Value = (object?)request.Category ?? DBNull.Value;
        //                cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = (object?)request.EmployeeNo ?? DBNull.Value;
        //                cmd.Parameters.Add("EMPLOYEE_NAME", OracleDbType.Varchar2).Value = (object?)request.EmployeeName ?? DBNull.Value;
        //                cmd.Parameters.Add("DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.Designation ?? DBNull.Value;
        //                cmd.Parameters.Add("DEPARTMENT", OracleDbType.Varchar2).Value = (object?)request.Department ?? DBNull.Value;
        //                cmd.Parameters.Add("EMAIL", OracleDbType.Varchar2).Value = (object?)request.Email ?? DBNull.Value;
        //                cmd.Parameters.Add("CONTACT_NO", OracleDbType.Varchar2).Value = (object?)request.ContactNo ?? DBNull.Value;
        //                cmd.Parameters.Add("USER_ID", OracleDbType.Varchar2).Value = (object?)request.UserId ?? DBNull.Value;
        //                cmd.Parameters.Add("FY", OracleDbType.Varchar2).Value = (object?)request.FY ?? DBNull.Value;
        //                cmd.Parameters.Add("QUARTER", OracleDbType.Varchar2).Value = (object?)request.Quarter ?? DBNull.Value;

        //                cmd.Parameters.Add("INITIATIVE", OracleDbType.Clob).Value = (object?)request.Initiative ?? DBNull.Value;
        //                cmd.Parameters.Add("IMPACT_AREA", OracleDbType.Varchar2).Value = (object?)request.ImpactArea ?? DBNull.Value;
        //                cmd.Parameters.Add("START_DATE", OracleDbType.Date).Value = (object?)request.StartDate ?? DBNull.Value;
        //                cmd.Parameters.Add("COMPLETION_DATE", OracleDbType.Date).Value = (object?)request.CompletionDate ?? DBNull.Value;

        //                cmd.Parameters.Add("PROBLEM_DESCRIPTION", OracleDbType.Clob).Value = (object?)request.ProblemDescription ?? DBNull.Value;
        //                cmd.Parameters.Add("SOLUTION_IMPLEMENTED", OracleDbType.Clob).Value = (object?)request.SolutionImplemented ?? DBNull.Value;
        //                cmd.Parameters.Add("COST_INCURRED", OracleDbType.Decimal).Value = (object?)request.CostIncurred ?? DBNull.Value;
        //                cmd.Parameters.Add("TANGIBLE_BENEFITS", OracleDbType.Clob).Value = (object?)request.TangibleBenefits ?? DBNull.Value;
        //                cmd.Parameters.Add("SUPPORTING_ATTACHMENT_USER", OracleDbType.Clob).Value = (object?)request.SUPPORTINGATTACHMENTUSER ?? DBNull.Value;



        //                cmd.Parameters.Add("MENTORING_OBJECTIVES", OracleDbType.Clob).Value = (object?)request.MentoringObjectives ?? DBNull.Value;
        //                cmd.Parameters.Add("INTELLECTUAL_SUPPORT", OracleDbType.Clob).Value = (object?)request.IntellectualSupport ?? DBNull.Value;
        //                cmd.Parameters.Add("MENTEE_FEEDBACK", OracleDbType.Clob).Value = (object?)request.MenteeFeedback ?? DBNull.Value;

        //                cmd.Parameters.Add("U_ID", OracleDbType.Varchar2).Value = (object?)request.UId ?? DBNull.Value;
        //                cmd.Parameters.Add("VENDOR_NAME", OracleDbType.Varchar2).Value = (object?)request.VendorName ?? DBNull.Value;
        //                cmd.Parameters.Add("OUTSTANDING_DELIVERABLES", OracleDbType.Clob).Value = (object?)request.OutstandingDeliverables ?? DBNull.Value;
        //                cmd.Parameters.Add("DEPARTMENT_IMPACT", OracleDbType.Clob).Value = (object?)request.DepartmentImpact ?? DBNull.Value;

        //                cmd.Parameters.Add("TEAM_NAME", OracleDbType.Varchar2).Value = (object?)request.TeamName ?? DBNull.Value;
        //                cmd.Parameters.Add("PROJECT_TITLE", OracleDbType.Varchar2).Value = (object?)request.ProjectTitle ?? DBNull.Value;
        //                cmd.Parameters.Add("PROJECT_DESCRIPTION", OracleDbType.Clob).Value = (object?)request.ProjectDescription ?? DBNull.Value;
        //                cmd.Parameters.Add("PROJECT_COST", OracleDbType.Decimal).Value = (object?)request.ProjectCost ?? DBNull.Value;

        //                cmd.Parameters.Add("NOMINATED_BY_EMP_NO", OracleDbType.Varchar2).Value = (object?)request.NominatedByEmpNo ?? DBNull.Value;
        //                cmd.Parameters.Add("NOMINATED_BY_NAME", OracleDbType.Varchar2).Value = (object?)request.NominatedByName ?? DBNull.Value;
        //                cmd.Parameters.Add("NOMINATED_BY_DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.NominatedByDesignation ?? DBNull.Value;

        //                cmd.Parameters.Add("APPROVED_BY_EMP_NO", OracleDbType.Varchar2).Value = (object?)request.ApprovedByEmpNo ?? DBNull.Value;
        //                cmd.Parameters.Add("APPROVED_BY_NAME", OracleDbType.Varchar2).Value = (object?)request.ApprovedByName ?? DBNull.Value;
        //                cmd.Parameters.Add("APPROVED_BY_DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.ApprovedByDesignation ?? DBNull.Value;

        //                cmd.Parameters.Add("HOD_REMARKS", OracleDbType.Clob).Value = (object?)request.HodRemarks ?? DBNull.Value;
        //                cmd.Parameters.Add("SUPPORTING_ATTACHMENT_HOD", OracleDbType.Clob).Value = (object?)request.SUPPORTINGATTACHMENTHOD ?? DBNull.Value;
        //                cmd.Parameters.Add("CREATED_BY", OracleDbType.Varchar2).Value = (object?)request.CreatedBy ?? DBNull.Value;

        //                int rows = await cmd.ExecuteNonQueryAsync();

        //                if (rows > 0)
        //                {
        //                    result.Success = true;
        //                    result.Message = "Nomination submitted successfully.";
        //                }
        //                else
        //                {
        //                    result.Success = false;
        //                    result.Message = "Failed to submit nomination.";
        //                }
        //            }
        //            catch (Exception ex)
        //            {
        //                result.Success = false;
        //                result.Message = ex.Message;
        //            }

        //            return result;
        //        }


        public async Task<Result> SubmitNomination(AwardNominationRequest request)
        {

            Result result = new Result();

            // ==========================================
            // 1. STRICT PAYLOAD VALIDATION
            // ==========================================
            if (request == null)
            {
                return new Result
                {
                    Success = false,
                    Message = "Invalid payload: Request object cannot be null."
                };
            }

            // Check for null, empty string, or whitespace
            if (string.IsNullOrWhiteSpace(request.Category))
            {
                return new Result
                {
                    Success = false,
                    Message = "Invalid Category: Category cannot be null, empty, or blank."
                };
            }

            // Reject literal placeholder values like "string", "STRING", etc.
            if (string.Equals(request.Category.Trim(), "string", StringComparison.OrdinalIgnoreCase))
            {
                return new Result
                {
                    Success = false,
                    Message = "Invalid Category: Default placeholder 'string' is not a valid category value."
                };
            }

            string category = request.Category.Trim();

            using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
            await conn.OpenAsync();

            // Start database transaction
            using OracleTransaction transaction = conn.BeginTransaction();

            try
            {
                #region 1. Insert Master Nomination & Retrieve Generated NOMINATION_ID

                string sqlInsertNomination = @"
INSERT INTO MOBAPP.AWARD_NOMINATION
(
    CATEGORY, EMPLOYEE_NO, EMPLOYEE_NAME, DESIGNATION, DEPARTMENT, EMAIL, CONTACT_NO,
    USER_ID, FY, QUARTER, STATUS, CREATED_DATE, INITIATIVE, IMPACT_AREA, START_DATE,
    COMPLETION_DATE, PROBLEM_DESCRIPTION, SOLUTION_IMPLEMENTED, COST_INCURRED,
    TANGIBLE_BENEFITS, SUPPORTING_ATTACHMENT_USER, MENTORING_OBJECTIVES, INTELLECTUAL_SUPPORT,
    MENTEE_FEEDBACK, U_ID, VENDOR_NAME, OUTSTANDING_DELIVERABLES, DEPARTMENT_IMPACT,
    TEAM_NAME, PROJECT_TITLE, PROJECT_DESCRIPTION, PROJECT_COST, NOMINATED_BY_EMP_NO,
    NOMINATED_BY_NAME, NOMINATED_BY_DESIGNATION, APPROVED_BY_EMP_NO, APPROVED_BY_NAME,
    APPROVED_BY_DESIGNATION, HOD_REMARKS, SUPPORTING_ATTACHMENT_HOD, CREATED_BY, IS_ACTIVE
)
VALUES
(
    :CATEGORY, :EMPLOYEE_NO, :EMPLOYEE_NAME, :DESIGNATION, :DEPARTMENT, :EMAIL, :CONTACT_NO,
    :USER_ID, :FY, :QUARTER, 'Submitted', SYSDATE, :INITIATIVE, :IMPACT_AREA, :START_DATE,
    :COMPLETION_DATE, :PROBLEM_DESCRIPTION, :SOLUTION_IMPLEMENTED, :COST_INCURRED,
    :TANGIBLE_BENEFITS, :SUPPORTING_ATTACHMENT_USER, :MENTORING_OBJECTIVES, :INTELLECTUAL_SUPPORT,
    :MENTEE_FEEDBACK, :U_ID, :VENDOR_NAME, :OUTSTANDING_DELIVERABLES, :DEPARTMENT_IMPACT,
    :TEAM_NAME, :PROJECT_TITLE, :PROJECT_DESCRIPTION, :PROJECT_COST, :NOMINATED_BY_EMP_NO,
    :NOMINATED_BY_NAME, :NOMINATED_BY_DESIGNATION, :APPROVED_BY_EMP_NO, :APPROVED_BY_NAME,
    :APPROVED_BY_DESIGNATION, :HOD_REMARKS, :SUPPORTING_ATTACHMENT_HOD, :CREATED_BY, 'Y'
)
RETURNING NOMINATION_ID INTO :NOMINATION_ID";

                using OracleCommand cmd = new OracleCommand(sqlInsertNomination, conn);
                cmd.Transaction = transaction;
                cmd.BindByName = true;

                // Add Parameters for Award Nomination
                cmd.Parameters.Add("CATEGORY", OracleDbType.Varchar2).Value = (object?)request.Category ?? DBNull.Value;
                cmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = (object?)request.EmployeeNo ?? DBNull.Value;
                cmd.Parameters.Add("EMPLOYEE_NAME", OracleDbType.Varchar2).Value = (object?)request.EmployeeName ?? DBNull.Value;
                cmd.Parameters.Add("DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.Designation ?? DBNull.Value;
                cmd.Parameters.Add("DEPARTMENT", OracleDbType.Varchar2).Value = (object?)request.Department ?? DBNull.Value;
                cmd.Parameters.Add("EMAIL", OracleDbType.Varchar2).Value = (object?)request.Email ?? DBNull.Value;
                cmd.Parameters.Add("CONTACT_NO", OracleDbType.Varchar2).Value = (object?)request.ContactNo ?? DBNull.Value;
                cmd.Parameters.Add("USER_ID", OracleDbType.Varchar2).Value = (object?)request.UserId ?? DBNull.Value;
                cmd.Parameters.Add("FY", OracleDbType.Varchar2).Value = (object?)request.FY ?? DBNull.Value;
                cmd.Parameters.Add("QUARTER", OracleDbType.Varchar2).Value = (object?)request.Quarter ?? DBNull.Value;

                cmd.Parameters.Add("INITIATIVE", OracleDbType.Clob).Value = (object?)request.Initiative ?? DBNull.Value;
                cmd.Parameters.Add("IMPACT_AREA", OracleDbType.Varchar2).Value = (object?)request.ImpactArea ?? DBNull.Value;
                cmd.Parameters.Add("START_DATE", OracleDbType.Date).Value = (object?)request.StartDate ?? DBNull.Value;
                cmd.Parameters.Add("COMPLETION_DATE", OracleDbType.Date).Value = (object?)request.CompletionDate ?? DBNull.Value;

                cmd.Parameters.Add("PROBLEM_DESCRIPTION", OracleDbType.Clob).Value = (object?)request.ProblemDescription ?? DBNull.Value;
                cmd.Parameters.Add("SOLUTION_IMPLEMENTED", OracleDbType.Clob).Value = (object?)request.SolutionImplemented ?? DBNull.Value;
                cmd.Parameters.Add("COST_INCURRED", OracleDbType.Decimal).Value = (object?)request.CostIncurred ?? DBNull.Value;
                cmd.Parameters.Add("TANGIBLE_BENEFITS", OracleDbType.Clob).Value = (object?)request.TangibleBenefits ?? DBNull.Value;
                cmd.Parameters.Add("SUPPORTING_ATTACHMENT_USER", OracleDbType.Clob).Value = (object?)request.SUPPORTINGATTACHMENTUSER ?? DBNull.Value;

                cmd.Parameters.Add("MENTORING_OBJECTIVES", OracleDbType.Clob).Value = (object?)request.MentoringObjectives ?? DBNull.Value;
                cmd.Parameters.Add("INTELLECTUAL_SUPPORT", OracleDbType.Clob).Value = (object?)request.IntellectualSupport ?? DBNull.Value;
                cmd.Parameters.Add("MENTEE_FEEDBACK", OracleDbType.Clob).Value = (object?)request.MenteeFeedback ?? DBNull.Value;

                cmd.Parameters.Add("U_ID", OracleDbType.Varchar2).Value = (object?)request.UId ?? DBNull.Value;
                cmd.Parameters.Add("VENDOR_NAME", OracleDbType.Varchar2).Value = (object?)request.VendorName ?? DBNull.Value;
                cmd.Parameters.Add("OUTSTANDING_DELIVERABLES", OracleDbType.Clob).Value = (object?)request.OutstandingDeliverables ?? DBNull.Value;
                cmd.Parameters.Add("DEPARTMENT_IMPACT", OracleDbType.Clob).Value = (object?)request.DepartmentImpact ?? DBNull.Value;

                cmd.Parameters.Add("TEAM_NAME", OracleDbType.Varchar2).Value = (object?)request.TeamName ?? DBNull.Value;
                cmd.Parameters.Add("PROJECT_TITLE", OracleDbType.Varchar2).Value = (object?)request.ProjectTitle ?? DBNull.Value;
                cmd.Parameters.Add("PROJECT_DESCRIPTION", OracleDbType.Clob).Value = (object?)request.ProjectDescription ?? DBNull.Value;
                cmd.Parameters.Add("PROJECT_COST", OracleDbType.Decimal).Value = (object?)request.ProjectCost ?? DBNull.Value;

                cmd.Parameters.Add("NOMINATED_BY_EMP_NO", OracleDbType.Varchar2).Value = (object?)request.NominatedByEmpNo ?? DBNull.Value;
                cmd.Parameters.Add("NOMINATED_BY_NAME", OracleDbType.Varchar2).Value = (object?)request.NominatedByName ?? DBNull.Value;
                cmd.Parameters.Add("NOMINATED_BY_DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.NominatedByDesignation ?? DBNull.Value;

                cmd.Parameters.Add("APPROVED_BY_EMP_NO", OracleDbType.Varchar2).Value = (object?)request.ApprovedByEmpNo ?? DBNull.Value;
                cmd.Parameters.Add("APPROVED_BY_NAME", OracleDbType.Varchar2).Value = (object?)request.ApprovedByName ?? DBNull.Value;
                cmd.Parameters.Add("APPROVED_BY_DESIGNATION", OracleDbType.Varchar2).Value = (object?)request.ApprovedByDesignation ?? DBNull.Value;

                cmd.Parameters.Add("HOD_REMARKS", OracleDbType.Clob).Value = (object?)request.HodRemarks ?? DBNull.Value;
                cmd.Parameters.Add("SUPPORTING_ATTACHMENT_HOD", OracleDbType.Clob).Value = (object?)request.SUPPORTINGATTACHMENTHOD ?? DBNull.Value;
                cmd.Parameters.Add("CREATED_BY", OracleDbType.Varchar2).Value = (object?)request.CreatedBy ?? DBNull.Value;

                // Output parameter to fetch generated NOMINATION_ID
                OracleParameter pNominationId = new OracleParameter("NOMINATION_ID", OracleDbType.Int64)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(pNominationId);

                await cmd.ExecuteNonQueryAsync();

                // Extract generated Nomination ID
                long nominationId = Convert.ToInt64(pNominationId.Value.ToString());

                #endregion

                #region 2. Conditional Logic: Insert Team Members if Category == DREAM_TEAM

                if (string.Equals(request.Category, "DREAM_TEAM", StringComparison.OrdinalIgnoreCase)
                    && request.TeamMembers != null && request.TeamMembers.Any())
                {
                    string sqlInsertMember = @"
INSERT INTO MOBAPP.RACE_AWARD_NOMINATION_TEAM
(
    NOMINATION_ID,
    EMPLOYEE_NO,
    EMPLOYEE_NAME,
    DESIGNATION,
    DEPARTMENT,
    EMAIL,
    CONTACT_NO,
    CREATED_BY,
    CREATED_DATE
)
VALUES
(
    :NOMINATION_ID,
    :EMPLOYEE_NO,
    :EMPLOYEE_NAME,
    :DESIGNATION,
    :DEPARTMENT,
    :EMAIL,
    :CONTACT_NO,
    :CREATED_BY,
    SYSDATE
)";

                    foreach (var member in request.TeamMembers)
                    {
                        using OracleCommand memberCmd = new OracleCommand(sqlInsertMember, conn);
                        memberCmd.Transaction = transaction;
                        memberCmd.BindByName = true;

                        memberCmd.Parameters.Add("NOMINATION_ID", OracleDbType.Int64).Value = nominationId;
                        memberCmd.Parameters.Add("EMPLOYEE_NO", OracleDbType.Varchar2).Value = (object?)member.EmployeeNo ?? DBNull.Value;
                        memberCmd.Parameters.Add("EMPLOYEE_NAME", OracleDbType.Varchar2).Value = (object?)member.EmployeeName ?? DBNull.Value;
                        memberCmd.Parameters.Add("DESIGNATION", OracleDbType.Varchar2).Value = (object?)member.Designation ?? DBNull.Value;
                        memberCmd.Parameters.Add("DEPARTMENT", OracleDbType.Varchar2).Value = (object?)member.Department ?? DBNull.Value;
                        memberCmd.Parameters.Add("EMAIL", OracleDbType.Varchar2).Value = (object?)member.Email ?? DBNull.Value;
                        memberCmd.Parameters.Add("CONTACT_NO", OracleDbType.Varchar2).Value = (object?)member.ContactNo ?? DBNull.Value;
                        memberCmd.Parameters.Add("CREATED_BY", OracleDbType.Varchar2).Value = (object?)request.CreatedBy ?? DBNull.Value;

                        await memberCmd.ExecuteNonQueryAsync();
                    }
                }

                #endregion

                // Commit transaction if all operations succeed
                await transaction.CommitAsync();

                result.Success = true;
                result.Message = "Nomination submitted successfully.";
            }
            catch (Exception ex)
            {
                // Rollback transaction on failure
                await transaction.RollbackAsync();
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }

        //public async Task<Result> GetAllNominations()
        //{
        //    Result result = new Result();

        //    try
        //    {
        //        List<AwardNominationResponse> nominations = new();

        //        using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));

        //        await conn.OpenAsync();

        //        string query = @"
        //    SELECT *
        //    FROM MOBAPP.AWARD_NOMINATION
        //    WHERE IS_ACTIVE = 'Y'
        //    ORDER BY CREATED_DATE DESC";

        //        using OracleCommand cmd = new OracleCommand(query, conn);

        //        using OracleDataReader reader = await cmd.ExecuteReaderAsync();

        //        while (await reader.ReadAsync())
        //        {
        //            nominations.Add(new AwardNominationResponse
        //            {
        //                NominationId = reader["NOMINATION_ID"] == DBNull.Value ? 0 : Convert.ToDecimal(reader["NOMINATION_ID"]),
        //                NominationNo = reader["NOMINATION_NO"]?.ToString(),

        //                Category = reader["CATEGORY"]?.ToString(),

        //                EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
        //                EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
        //                Designation = reader["DESIGNATION"]?.ToString(),
        //                Department = reader["DEPARTMENT"]?.ToString(),
        //                Email = reader["EMAIL"]?.ToString(),
        //                ContactNo = reader["CONTACT_NO"]?.ToString(),
        //                UserId = reader["USER_ID"]?.ToString(),

        //                FY = reader["FY"]?.ToString(),
        //                Quarter = reader["QUARTER"]?.ToString(),
        //                Status = reader["STATUS"]?.ToString(),

        //                CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"]),
        //                SubmittedDate = reader["SUBMITTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SUBMITTED_DATE"]),

        //                Initiative = reader["INITIATIVE"]?.ToString(),
        //                ImpactArea = reader["IMPACT_AREA"]?.ToString(),
        //                StartDate = reader["START_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["START_DATE"]),
        //                CompletionDate = reader["COMPLETION_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["COMPLETION_DATE"]),
        //                ProblemDescription = reader["PROBLEM_DESCRIPTION"]?.ToString(),
        //                SolutionImplemented = reader["SOLUTION_IMPLEMENTED"]?.ToString(),
        //                CostIncurred = reader["COST_INCURRED"] == DBNull.Value ? null : Convert.ToDecimal(reader["COST_INCURRED"]),
        //                TangibleBenefits = reader["TANGIBLE_BENEFITS"]?.ToString(),

        //                MentoringObjectives = reader["MENTORING_OBJECTIVES"]?.ToString(),
        //                IntellectualSupport = reader["INTELLECTUAL_SUPPORT"]?.ToString(),
        //                MenteeFeedback = reader["MENTEE_FEEDBACK"]?.ToString(),

        //                UId = reader["U_ID"]?.ToString(),
        //                VendorName = reader["VENDOR_NAME"]?.ToString(),
        //                OutstandingDeliverables = reader["OUTSTANDING_DELIVERABLES"]?.ToString(),
        //                DepartmentImpact = reader["DEPARTMENT_IMPACT"]?.ToString(),

        //                TeamName = reader["TEAM_NAME"]?.ToString(),
        //                ProjectTitle = reader["PROJECT_TITLE"]?.ToString(),
        //                ProjectDescription = reader["PROJECT_DESCRIPTION"]?.ToString(),
        //                ProjectCost = reader["PROJECT_COST"] == DBNull.Value ? null : Convert.ToDecimal(reader["PROJECT_COST"]),

        //                NominatedByEmpNo = reader["NOMINATED_BY_EMP_NO"]?.ToString(),
        //                NominatedByName = reader["NOMINATED_BY_NAME"]?.ToString(),
        //                NominatedByDesignation = reader["NOMINATED_BY_DESIGNATION"]?.ToString(),

        //                ApprovedByEmpNo = reader["APPROVED_BY_EMP_NO"]?.ToString(),
        //                ApprovedByName = reader["APPROVED_BY_NAME"]?.ToString(),
        //                ApprovedByDesignation = reader["APPROVED_BY_DESIGNATION"]?.ToString(),
        //                HodRemarks = reader["HOD_REMARKS"]?.ToString(),

        //                ReviewedBy = reader["REVIEWED_BY"]?.ToString(),
        //                ReviewDate = reader["REVIEW_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["REVIEW_DATE"]),
        //                ReviewRemarks = reader["REVIEW_REMARKS"]?.ToString(),

        //                ShortlistedBy = reader["SHORTLISTED_BY"]?.ToString(),
        //                ShortlistedDate = reader["SHORTLISTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SHORTLISTED_DATE"]),
        //                ShortlistRemarks = reader["SHORTLIST_REMARKS"]?.ToString(),

        //                FileName = reader["FILE_NAME"]?.ToString(),
        //                FilePath = reader["FILE_PATH"]?.ToString(),
        //                FileSize = reader["FILE_SIZE"] == DBNull.Value ? null : Convert.ToDecimal(reader["FILE_SIZE"]),
        //                FileType = reader["FILE_TYPE"]?.ToString(),

        //                CreatedBy = reader["CREATED_BY"]?.ToString(),
        //                UpdatedBy = reader["UPDATED_BY"]?.ToString(),
        //                UpdatedDate = reader["UPDATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["UPDATED_DATE"]),

        //                IsActive = reader["IS_ACTIVE"]?.ToString(),

        //                SupportingAttachmentUser = reader["SUPPORTING_ATTACHMENT_USER"]?.ToString(),
        //                SupportingAttachmentHod = reader["SUPPORTING_ATTACHMENT_HOD"]?.ToString()
        //            });
        //        }

        //        result.Success = true;
        //        result.Message = "Data fetched successfully.";
        //        result.Data = nominations;
        //    }
        //    catch (Exception ex)
        //    {
        //        result.Success = false;
        //        result.Message = ex.Message;
        //    }

        //    return result;
        //}



        public async Task<Result> GetAllNominations()
        {
            Result result = new Result();

            try
            {
                List<AwardNominationResponse> nominations = new();

                using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
                await conn.OpenAsync();

                // 1. Fetch Main Nominations
                string query = @"
            SELECT *
            FROM MOBAPP.AWARD_NOMINATION
            WHERE IS_ACTIVE = 'Y'
            ORDER BY CREATED_DATE DESC";

                using (OracleCommand cmd = new OracleCommand(query, conn))
                using (OracleDataReader reader = await cmd.ExecuteReaderAsync())
                {
                    while (await reader.ReadAsync())
                    {
                        nominations.Add(new AwardNominationResponse
                        {
                            NominationId = reader["NOMINATION_ID"] == DBNull.Value ? 0 : Convert.ToDecimal(reader["NOMINATION_ID"]),
                            NominationNo = reader["NOMINATION_NO"]?.ToString(),

                            Category = reader["CATEGORY"]?.ToString(),

                            EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
                            EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
                            Designation = reader["DESIGNATION"]?.ToString(),
                            Department = reader["DEPARTMENT"]?.ToString(),
                            Email = reader["EMAIL"]?.ToString(),
                            ContactNo = reader["CONTACT_NO"]?.ToString(),
                            UserId = reader["USER_ID"]?.ToString(),

                            FY = reader["FY"]?.ToString(),
                            Quarter = reader["QUARTER"]?.ToString(),
                            Status = reader["STATUS"]?.ToString(),

                            CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"]),
                            SubmittedDate = reader["SUBMITTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SUBMITTED_DATE"]),

                            Initiative = reader["INITIATIVE"]?.ToString(),
                            ImpactArea = reader["IMPACT_AREA"]?.ToString(),
                            StartDate = reader["START_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["START_DATE"]),
                            CompletionDate = reader["COMPLETION_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["COMPLETION_DATE"]),
                            ProblemDescription = reader["PROBLEM_DESCRIPTION"]?.ToString(),
                            SolutionImplemented = reader["SOLUTION_IMPLEMENTED"]?.ToString(),
                            CostIncurred = reader["COST_INCURRED"] == DBNull.Value ? null : Convert.ToDecimal(reader["COST_INCURRED"]),
                            TangibleBenefits = reader["TANGIBLE_BENEFITS"]?.ToString(),

                            MentoringObjectives = reader["MENTORING_OBJECTIVES"]?.ToString(),
                            IntellectualSupport = reader["INTELLECTUAL_SUPPORT"]?.ToString(),
                            MenteeFeedback = reader["MENTEE_FEEDBACK"]?.ToString(),

                            UId = reader["U_ID"]?.ToString(),
                            VendorName = reader["VENDOR_NAME"]?.ToString(),
                            OutstandingDeliverables = reader["OUTSTANDING_DELIVERABLES"]?.ToString(),
                            DepartmentImpact = reader["DEPARTMENT_IMPACT"]?.ToString(),

                            TeamName = reader["TEAM_NAME"]?.ToString(),
                            ProjectTitle = reader["PROJECT_TITLE"]?.ToString(),
                            ProjectDescription = reader["PROJECT_DESCRIPTION"]?.ToString(),
                            ProjectCost = reader["PROJECT_COST"] == DBNull.Value ? null : Convert.ToDecimal(reader["PROJECT_COST"]),

                            NominatedByEmpNo = reader["NOMINATED_BY_EMP_NO"]?.ToString(),
                            NominatedByName = reader["NOMINATED_BY_NAME"]?.ToString(),
                            NominatedByDesignation = reader["NOMINATED_BY_DESIGNATION"]?.ToString(),

                            ApprovedByEmpNo = reader["APPROVED_BY_EMP_NO"]?.ToString(),
                            ApprovedByName = reader["APPROVED_BY_NAME"]?.ToString(),
                            ApprovedByDesignation = reader["APPROVED_BY_DESIGNATION"]?.ToString(),
                            HodRemarks = reader["HOD_REMARKS"]?.ToString(),

                            ReviewedBy = reader["REVIEWED_BY"]?.ToString(),
                            ReviewDate = reader["REVIEW_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["REVIEW_DATE"]),
                            ReviewRemarks = reader["REVIEW_REMARKS"]?.ToString(),

                            ShortlistedBy = reader["SHORTLISTED_BY"]?.ToString(),
                            ShortlistedDate = reader["SHORTLISTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SHORTLISTED_DATE"]),
                            ShortlistRemarks = reader["SHORTLIST_REMARKS"]?.ToString(),

                            FileName = reader["FILE_NAME"]?.ToString(),
                            FilePath = reader["FILE_PATH"]?.ToString(),
                            FileSize = reader["FILE_SIZE"] == DBNull.Value ? null : Convert.ToDecimal(reader["FILE_SIZE"]),
                            FileType = reader["FILE_TYPE"]?.ToString(),

                            CreatedBy = reader["CREATED_BY"]?.ToString(),
                            UpdatedBy = reader["UPDATED_BY"]?.ToString(),
                            UpdatedDate = reader["UPDATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["UPDATED_DATE"]),

                            IsActive = reader["IS_ACTIVE"]?.ToString(),

                            SupportingAttachmentUser = reader["SUPPORTING_ATTACHMENT_USER"]?.ToString(),
                            SupportingAttachmentHod = reader["SUPPORTING_ATTACHMENT_HOD"]?.ToString(),

                            TeamMembers = new List<TeamMemberResponse>()
                        });
                    }
                }

                // 2. Fetch Team Members in Bulk for all DREAM_TEAM nominations
                var dreamTeamIds = nominations
                    .Where(n => string.Equals(n.Category, "DREAM_TEAM", StringComparison.OrdinalIgnoreCase))
                    .Select(n => n.NominationId)
                    .ToList();

                if (dreamTeamIds.Any())
                {
                    // Create parameterized bind variables dynamically to prevent SQL Injection
                    var paramNames = dreamTeamIds.Select((_, index) => $":id{index}").ToArray();

                    string teamQuery = $@"
                SELECT
                    TEAM_MEMBER_ID,
                    NOMINATION_ID,
                    EMPLOYEE_NO,
                    EMPLOYEE_NAME,
                    DESIGNATION,
                    DEPARTMENT,
                    EMAIL,
                    CONTACT_NO
                FROM MOBAPP.RACE_AWARD_NOMINATION_TEAM
                WHERE NOMINATION_ID IN ({string.Join(", ", paramNames)})
                  AND IS_ACTIVE = 'Y'
                ORDER BY TEAM_MEMBER_ID";

                    using (OracleCommand teamCmd = new OracleCommand(teamQuery, conn))
                    {
                        for (int i = 0; i < dreamTeamIds.Count; i++)
                        {
                            teamCmd.Parameters.Add(paramNames[i], OracleDbType.Decimal).Value = dreamTeamIds[i];
                        }

                        using (OracleDataReader teamReader = await teamCmd.ExecuteReaderAsync())
                        {
                            // Create lookup mapping for O(1) matching speed
                            var nominationLookup = nominations.ToDictionary(n => n.NominationId);

                            while (await teamReader.ReadAsync())
                            {
                                decimal nominationId = Convert.ToDecimal(teamReader["NOMINATION_ID"]);

                                if (nominationLookup.TryGetValue(nominationId, out var nomination))
                                {
                                    nomination.TeamMembers.Add(new TeamMemberResponse
                                    {
                                        TeamMemberId = Convert.ToDecimal(teamReader["TEAM_MEMBER_ID"]),
                                        NominationId = nominationId,
                                        EmployeeNo = teamReader["EMPLOYEE_NO"]?.ToString(),
                                        EmployeeName = teamReader["EMPLOYEE_NAME"]?.ToString(),
                                        Designation = teamReader["DESIGNATION"]?.ToString(),
                                        Department = teamReader["DEPARTMENT"]?.ToString(),
                                        Email = teamReader["EMAIL"]?.ToString(),
                                        ContactNo = teamReader["CONTACT_NO"]?.ToString()
                                    });
                                }
                            }
                        }
                    }
                }

                result.Success = true;
                result.Message = "Data fetched successfully.";
                result.Data = nominations;
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }

        //public async Task<Result> GetAllNominationsbydept(string Dept)
        //{
        //    Result result = new Result();

        //    try
        //    {
        //        List<AwardNominationResponse> nominations = new();

        //        using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));

        //        await conn.OpenAsync();

        //        string query = @"
        //    SELECT *
        //    FROM MOBAPP.AWARD_NOMINATION
        //    WHERE IS_ACTIVE = 'Y'
        //      AND DEPARTMENT = :DEPT
        //    ORDER BY CREATED_DATE DESC";

        //        using OracleCommand cmd = new OracleCommand(query, conn);

        //        cmd.BindByName = true;
        //        cmd.Parameters.Add("DEPT", OracleDbType.Varchar2).Value = Dept;

        //        using OracleDataReader reader = await cmd.ExecuteReaderAsync();

        //        while (await reader.ReadAsync())
        //        {

        //            nominations.Add(new AwardNominationResponse
        //            {
        //                NominationId = reader["NOMINATION_ID"] == DBNull.Value ? 0 : Convert.ToDecimal(reader["NOMINATION_ID"]),
        //                NominationNo = reader["NOMINATION_NO"]?.ToString(),

        //                Category = reader["CATEGORY"]?.ToString(),

        //                EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
        //                EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
        //                Designation = reader["DESIGNATION"]?.ToString(),
        //                Department = reader["DEPARTMENT"]?.ToString(),
        //                Email = reader["EMAIL"]?.ToString(),
        //                ContactNo = reader["CONTACT_NO"]?.ToString(),
        //                UserId = reader["USER_ID"]?.ToString(),

        //                FY = reader["FY"]?.ToString(),
        //                Quarter = reader["QUARTER"]?.ToString(),
        //                Status = reader["STATUS"]?.ToString(),

        //                CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"]),
        //                SubmittedDate = reader["SUBMITTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SUBMITTED_DATE"]),

        //                Initiative = reader["INITIATIVE"]?.ToString(),
        //                ImpactArea = reader["IMPACT_AREA"]?.ToString(),
        //                StartDate = reader["START_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["START_DATE"]),
        //                CompletionDate = reader["COMPLETION_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["COMPLETION_DATE"]),
        //                ProblemDescription = reader["PROBLEM_DESCRIPTION"]?.ToString(),
        //                SolutionImplemented = reader["SOLUTION_IMPLEMENTED"]?.ToString(),
        //                CostIncurred = reader["COST_INCURRED"] == DBNull.Value ? null : Convert.ToDecimal(reader["COST_INCURRED"]),
        //                TangibleBenefits = reader["TANGIBLE_BENEFITS"]?.ToString(),

        //                MentoringObjectives = reader["MENTORING_OBJECTIVES"]?.ToString(),
        //                IntellectualSupport = reader["INTELLECTUAL_SUPPORT"]?.ToString(),
        //                MenteeFeedback = reader["MENTEE_FEEDBACK"]?.ToString(),

        //                UId = reader["U_ID"]?.ToString(),
        //                VendorName = reader["VENDOR_NAME"]?.ToString(),
        //                OutstandingDeliverables = reader["OUTSTANDING_DELIVERABLES"]?.ToString(),
        //                DepartmentImpact = reader["DEPARTMENT_IMPACT"]?.ToString(),

        //                TeamName = reader["TEAM_NAME"]?.ToString(),
        //                ProjectTitle = reader["PROJECT_TITLE"]?.ToString(),
        //                ProjectDescription = reader["PROJECT_DESCRIPTION"]?.ToString(),
        //                ProjectCost = reader["PROJECT_COST"] == DBNull.Value ? null : Convert.ToDecimal(reader["PROJECT_COST"]),

        //                NominatedByEmpNo = reader["NOMINATED_BY_EMP_NO"]?.ToString(),
        //                NominatedByName = reader["NOMINATED_BY_NAME"]?.ToString(),
        //                NominatedByDesignation = reader["NOMINATED_BY_DESIGNATION"]?.ToString(),

        //                ApprovedByEmpNo = reader["APPROVED_BY_EMP_NO"]?.ToString(),
        //                ApprovedByName = reader["APPROVED_BY_NAME"]?.ToString(),
        //                ApprovedByDesignation = reader["APPROVED_BY_DESIGNATION"]?.ToString(),
        //                HodRemarks = reader["HOD_REMARKS"]?.ToString(),

        //                ReviewedBy = reader["REVIEWED_BY"]?.ToString(),
        //                ReviewDate = reader["REVIEW_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["REVIEW_DATE"]),
        //                ReviewRemarks = reader["REVIEW_REMARKS"]?.ToString(),

        //                ShortlistedBy = reader["SHORTLISTED_BY"]?.ToString(),
        //                ShortlistedDate = reader["SHORTLISTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SHORTLISTED_DATE"]),
        //                ShortlistRemarks = reader["SHORTLIST_REMARKS"]?.ToString(),

        //                FileName = reader["FILE_NAME"]?.ToString(),
        //                FilePath = reader["FILE_PATH"]?.ToString(),
        //                FileSize = reader["FILE_SIZE"] == DBNull.Value ? null : Convert.ToDecimal(reader["FILE_SIZE"]),
        //                FileType = reader["FILE_TYPE"]?.ToString(),

        //                CreatedBy = reader["CREATED_BY"]?.ToString(),
        //                UpdatedBy = reader["UPDATED_BY"]?.ToString(),
        //                UpdatedDate = reader["UPDATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["UPDATED_DATE"]),

        //                IsActive = reader["IS_ACTIVE"]?.ToString(),

        //                SupportingAttachmentUser = reader["SUPPORTING_ATTACHMENT_USER"]?.ToString(),
        //                SupportingAttachmentHod = reader["SUPPORTING_ATTACHMENT_HOD"]?.ToString()
        //            });
        //        }

        //        result.Success = true;
        //        result.Message = "Data fetched successfully.";
        //        result.Data = nominations;
        //    }
        //    catch (Exception ex)
        //    {
        //        result.Success = false;
        //        result.Message = ex.Message;
        //    }

        //    return result;
        //}


        public async Task<Result> GetAllNominationsbydept(string Dept)
        {
            Result result = new Result();

            try
            {
                List<AwardNominationResponse> nominations = new();

                using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
                await conn.OpenAsync();

                // 1. Fetch Nominations for the specified Department
                string query = @"
            SELECT *
            FROM MOBAPP.AWARD_NOMINATION
            WHERE IS_ACTIVE = 'Y'
              AND DEPARTMENT = :DEPT
            ORDER BY CREATED_DATE DESC";

                using (OracleCommand cmd = new OracleCommand(query, conn))
                {
                    cmd.BindByName = true;
                    cmd.Parameters.Add("DEPT", OracleDbType.Varchar2).Value = Dept;

                    using (OracleDataReader reader = await cmd.ExecuteReaderAsync())
                    {
                        while (await reader.ReadAsync())
                        {
                            nominations.Add(new AwardNominationResponse
                            {
                                NominationId = reader["NOMINATION_ID"] == DBNull.Value ? 0 : Convert.ToDecimal(reader["NOMINATION_ID"]),
                                NominationNo = reader["NOMINATION_NO"]?.ToString(),

                                Category = reader["CATEGORY"]?.ToString(),

                                EmployeeNo = reader["EMPLOYEE_NO"]?.ToString(),
                                EmployeeName = reader["EMPLOYEE_NAME"]?.ToString(),
                                Designation = reader["DESIGNATION"]?.ToString(),
                                Department = reader["DEPARTMENT"]?.ToString(),
                                Email = reader["EMAIL"]?.ToString(),
                                ContactNo = reader["CONTACT_NO"]?.ToString(),
                                UserId = reader["USER_ID"]?.ToString(),

                                FY = reader["FY"]?.ToString(),
                                Quarter = reader["QUARTER"]?.ToString(),
                                Status = reader["STATUS"]?.ToString(),

                                CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"]),
                                SubmittedDate = reader["SUBMITTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SUBMITTED_DATE"]),

                                Initiative = reader["INITIATIVE"]?.ToString(),
                                ImpactArea = reader["IMPACT_AREA"]?.ToString(),
                                StartDate = reader["START_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["START_DATE"]),
                                CompletionDate = reader["COMPLETION_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["COMPLETION_DATE"]),
                                ProblemDescription = reader["PROBLEM_DESCRIPTION"]?.ToString(),
                                SolutionImplemented = reader["SOLUTION_IMPLEMENTED"]?.ToString(),
                                CostIncurred = reader["COST_INCURRED"] == DBNull.Value ? null : Convert.ToDecimal(reader["COST_INCURRED"]),
                                TangibleBenefits = reader["TANGIBLE_BENEFITS"]?.ToString(),

                                MentoringObjectives = reader["MENTORING_OBJECTIVES"]?.ToString(),
                                IntellectualSupport = reader["INTELLECTUAL_SUPPORT"]?.ToString(),
                                MenteeFeedback = reader["MENTEE_FEEDBACK"]?.ToString(),

                                UId = reader["U_ID"]?.ToString(),
                                VendorName = reader["VENDOR_NAME"]?.ToString(),
                                OutstandingDeliverables = reader["OUTSTANDING_DELIVERABLES"]?.ToString(),
                                DepartmentImpact = reader["DEPARTMENT_IMPACT"]?.ToString(),

                                TeamName = reader["TEAM_NAME"]?.ToString(),
                                ProjectTitle = reader["PROJECT_TITLE"]?.ToString(),
                                ProjectDescription = reader["PROJECT_DESCRIPTION"]?.ToString(),
                                ProjectCost = reader["PROJECT_COST"] == DBNull.Value ? null : Convert.ToDecimal(reader["PROJECT_COST"]),

                                NominatedByEmpNo = reader["NOMINATED_BY_EMP_NO"]?.ToString(),
                                NominatedByName = reader["NOMINATED_BY_NAME"]?.ToString(),
                                NominatedByDesignation = reader["NOMINATED_BY_DESIGNATION"]?.ToString(),

                                ApprovedByEmpNo = reader["APPROVED_BY_EMP_NO"]?.ToString(),
                                ApprovedByName = reader["APPROVED_BY_NAME"]?.ToString(),
                                ApprovedByDesignation = reader["APPROVED_BY_DESIGNATION"]?.ToString(),
                                HodRemarks = reader["HOD_REMARKS"]?.ToString(),

                                ReviewedBy = reader["REVIEWED_BY"]?.ToString(),
                                ReviewDate = reader["REVIEW_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["REVIEW_DATE"]),
                                ReviewRemarks = reader["REVIEW_REMARKS"]?.ToString(),

                                ShortlistedBy = reader["SHORTLISTED_BY"]?.ToString(),
                                ShortlistedDate = reader["SHORTLISTED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["SHORTLISTED_DATE"]),
                                ShortlistRemarks = reader["SHORTLIST_REMARKS"]?.ToString(),

                                FileName = reader["FILE_NAME"]?.ToString(),
                                FilePath = reader["FILE_PATH"]?.ToString(),
                                FileSize = reader["FILE_SIZE"] == DBNull.Value ? null : Convert.ToDecimal(reader["FILE_SIZE"]),
                                FileType = reader["FILE_TYPE"]?.ToString(),

                                CreatedBy = reader["CREATED_BY"]?.ToString(),
                                UpdatedBy = reader["UPDATED_BY"]?.ToString(),
                                UpdatedDate = reader["UPDATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["UPDATED_DATE"]),

                                IsActive = reader["IS_ACTIVE"]?.ToString(),

                                SupportingAttachmentUser = reader["SUPPORTING_ATTACHMENT_USER"]?.ToString(),
                                SupportingAttachmentHod = reader["SUPPORTING_ATTACHMENT_HOD"]?.ToString(),

                                TeamMembers = new List<TeamMemberResponse>()
                            });
                        }
                    }
                }

                // 2. Fetch Team Members for any DREAM_TEAM nominations
                var dreamTeamIds = nominations
                    .Where(n => string.Equals(n.Category, "DREAM_TEAM", StringComparison.OrdinalIgnoreCase))
                    .Select(n => n.NominationId)
                    .ToList();

                if (dreamTeamIds.Any())
                {
                    var paramNames = dreamTeamIds.Select((_, index) => $":id{index}").ToArray();

                    string teamQuery = $@"
                SELECT
                    TEAM_MEMBER_ID,
                    NOMINATION_ID,
                    EMPLOYEE_NO,
                    EMPLOYEE_NAME,
                    DESIGNATION,
                    DEPARTMENT,
                    EMAIL,
                    CONTACT_NO
                FROM MOBAPP.RACE_AWARD_NOMINATION_TEAM
                WHERE NOMINATION_ID IN ({string.Join(", ", paramNames)})
                  AND IS_ACTIVE = 'Y'
                ORDER BY TEAM_MEMBER_ID";

                    using (OracleCommand teamCmd = new OracleCommand(teamQuery, conn))
                    {
                        teamCmd.BindByName = true;

                        for (int i = 0; i < dreamTeamIds.Count; i++)
                        {
                            teamCmd.Parameters.Add(paramNames[i].Replace(":", ""), OracleDbType.Decimal).Value = dreamTeamIds[i];
                        }

                        using (OracleDataReader teamReader = await teamCmd.ExecuteReaderAsync())
                        {
                            var nominationLookup = nominations.ToDictionary(n => n.NominationId);

                            while (await teamReader.ReadAsync())
                            {
                                decimal nominationId = Convert.ToDecimal(teamReader["NOMINATION_ID"]);

                                if (nominationLookup.TryGetValue(nominationId, out var nomination))
                                {
                                    nomination.TeamMembers.Add(new TeamMemberResponse
                                    {
                                        TeamMemberId = Convert.ToDecimal(teamReader["TEAM_MEMBER_ID"]),
                                        NominationId = nominationId,
                                        EmployeeNo = teamReader["EMPLOYEE_NO"]?.ToString(),
                                        EmployeeName = teamReader["EMPLOYEE_NAME"]?.ToString(),
                                        Designation = teamReader["DESIGNATION"]?.ToString(),
                                        Department = teamReader["DEPARTMENT"]?.ToString(),
                                        Email = teamReader["EMAIL"]?.ToString(),
                                        ContactNo = teamReader["CONTACT_NO"]?.ToString()
                                    });
                                }
                            }
                        }
                    }
                }

                result.Success = true;
                result.Message = "Data fetched successfully.";
                result.Data = nominations;
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }


        public async Task<Result> SubmitBetReview(BetReviewRequest request)
        {
            Result result = new Result();

            try
            {
                // 1. Validation: Prevent setting the status to "Shortlisted" via BET Review
                if (string.Equals(request.ReviewStatus, "Shortlisted", StringComparison.OrdinalIgnoreCase))
                {
                    result.Success = false;
                    result.Message = "Cannot submit review with 'Shortlisted' status in BET review stage.";
                    return result;
                }

                using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
                await conn.OpenAsync();

                // 2. Database Validation: Check current status to ensure it is not already 'Shortlisted'
                string checkQuery = @"
            SELECT STATUS 
            FROM MOBAPP.AWARD_NOMINATION 
            WHERE NOMINATION_ID = :NOMINATION_ID 
              AND IS_ACTIVE = 'Y'";

                using (OracleCommand checkCmd = new OracleCommand(checkQuery, conn))
                {
                    checkCmd.BindByName = true;
                    checkCmd.Parameters.Add("NOMINATION_ID", OracleDbType.Decimal).Value = request.NominationId;

                    object currentStatusObj = await checkCmd.ExecuteScalarAsync();

                    if (currentStatusObj == null || currentStatusObj == DBNull.Value)
                    {
                        result.Success = false;
                        result.Message = "Nomination not found or is inactive.";
                        return result;
                    }

                    string currentStatus = currentStatusObj.ToString();

                    if (string.Equals(currentStatus, "Shortlisted", StringComparison.OrdinalIgnoreCase))
                    {
                        result.Success = false;
                        result.Message = "Cannot modify review. This nomination has already been shortlisted.";
                        return result;
                    }
                }

                // 3. Execute Update Statement
                string query = @"
            UPDATE MOBAPP.AWARD_NOMINATION
            SET
                REVIEWED_BY = :REVIEWED_BY,
                REVIEW_DATE = SYSDATE,
                REVIEW_REMARKS = :REVIEW_REMARKS,
                STATUS = :STATUS,
                UPDATED_BY = :UPDATED_BY,
                UPDATED_DATE = SYSDATE
            WHERE NOMINATION_ID = :NOMINATION_ID
              AND IS_ACTIVE = 'Y'";

                using (OracleCommand cmd = new OracleCommand(query, conn))
                {
                    cmd.BindByName = true;

                    cmd.Parameters.Add("REVIEWED_BY", OracleDbType.Varchar2).Value = request.ReviewedBy;
                    cmd.Parameters.Add("REVIEW_REMARKS", OracleDbType.Clob).Value =
                        string.IsNullOrWhiteSpace(request.ReviewRemarks)
                            ? DBNull.Value
                            : request.ReviewRemarks;

                    cmd.Parameters.Add("STATUS", OracleDbType.Varchar2).Value = request.ReviewStatus;
                    cmd.Parameters.Add("UPDATED_BY", OracleDbType.Varchar2).Value = request.ReviewedBy;
                    cmd.Parameters.Add("NOMINATION_ID", OracleDbType.Decimal).Value = request.NominationId;

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        result.Success = true;
                        result.Message = "BET review submitted successfully.";
                    }
                    else
                    {
                        result.Success = false;
                        result.Message = "Nomination not found.";
                    }
                }
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }


        public async Task<Result> SubmitCboReview(CboReviewRequest request)
        {
            Result result = new Result();

            try
            {
                using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
                await conn.OpenAsync();

                // 1. Database Validation: Check if current status is already 'Shortlisted'
                string checkQuery = @"
            SELECT STATUS 
            FROM MOBAPP.AWARD_NOMINATION 
            WHERE NOMINATION_ID = :NOMINATION_ID 
              AND IS_ACTIVE = 'Y'";

                using (OracleCommand checkCmd = new OracleCommand(checkQuery, conn))
                {
                    checkCmd.BindByName = true;
                    checkCmd.Parameters.Add("NOMINATION_ID", OracleDbType.Decimal).Value = request.NominationId;

                    object currentStatusObj = await checkCmd.ExecuteScalarAsync();

                    if (currentStatusObj == null || currentStatusObj == DBNull.Value)
                    {
                        result.Success = false;
                        result.Message = "Nomination not found or is inactive.";
                        return result;
                    }

                    string currentStatus = currentStatusObj.ToString();

                    if (string.Equals(currentStatus, "Shortlisted", StringComparison.OrdinalIgnoreCase))
                    {
                        result.Success = false;
                        result.Message = "Cannot modify decision. This nomination has already been shortlisted.";
                        return result;
                    }
                }

                // 2. Execute Update Statement
                string query = @"
            UPDATE MOBAPP.AWARD_NOMINATION
            SET
                SHORTLISTED_BY      = :SHORTLISTED_BY,
                SHORTLISTED_DATE    = SYSDATE,
                SHORTLIST_REMARKS   = :SHORTLIST_REMARKS,
                STATUS              = :STATUS,
                UPDATED_BY          = :UPDATED_BY,
                UPDATED_DATE        = SYSDATE
            WHERE NOMINATION_ID = :NOMINATION_ID
              AND IS_ACTIVE = 'Y'";

                using (OracleCommand cmd = new OracleCommand(query, conn))
                {
                    cmd.BindByName = true;

                    cmd.Parameters.Add("SHORTLISTED_BY", OracleDbType.Varchar2).Value = request.ShortlistedBy;

                    cmd.Parameters.Add("SHORTLIST_REMARKS", OracleDbType.Clob).Value =
                        string.IsNullOrWhiteSpace(request.ShortlistRemarks)
                            ? DBNull.Value
                            : request.ShortlistRemarks;

                    cmd.Parameters.Add("STATUS", OracleDbType.Varchar2).Value = request.ShortlistStatus;

                    cmd.Parameters.Add("UPDATED_BY", OracleDbType.Varchar2).Value = request.ShortlistedBy;

                    cmd.Parameters.Add("NOMINATION_ID", OracleDbType.Decimal).Value = request.NominationId;

                    int rows = await cmd.ExecuteNonQueryAsync();

                    if (rows > 0)
                    {
                        result.Success = true;
                        result.Message = "CBO decision submitted successfully.";
                    }
                    else
                    {
                        result.Success = false;
                        result.Message = "Nomination not found.";
                    }
                }
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }


        public async Task<Result> GetDropdown(string type)
        {
            Result result = new Result();

            try
            {
                List<DropdownModel> list = new();

                using OracleConnection conn = new OracleConnection(_configuration.GetConnectionString("dbcs"));
                await conn.OpenAsync();

                string query = @"
            SELECT
                ID,
                VALUE,
                DISPLAY_TEXT,
                PARENT_VALUE,
                SORT_ORDER
            FROM MOBAPP.RACE_COMMON_DROPDOWN_MASTER
            WHERE UPPER(DROPDOWN_TYPE) = UPPER(:TYPE)
              AND IS_ACTIVE = 'Y'
            ORDER BY SORT_ORDER, DISPLAY_TEXT";

                using OracleCommand cmd = new OracleCommand(query, conn);
                cmd.BindByName = true;
                cmd.Parameters.Add("TYPE", OracleDbType.Varchar2).Value = type.Trim();

                using OracleDataReader reader = await cmd.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    list.Add(new DropdownModel
                    {
                        Id = Convert.ToInt32(reader["ID"]),
                        Value = reader["VALUE"]?.ToString(),
                        Text = reader["DISPLAY_TEXT"]?.ToString(),
                        ParentValue = reader["PARENT_VALUE"] == DBNull.Value
                                        ? null
                                        : reader["PARENT_VALUE"].ToString(),
                        SortOrder = reader["SORT_ORDER"] == DBNull.Value
                                        ? 0
                                        : Convert.ToInt32(reader["SORT_ORDER"])
                    });
                }

                result.Success = true;
                result.Message = list.Count > 0
                    ? "Dropdown data fetched successfully."
                    : "No records found.";

                result.Data = list;
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.Message = ex.Message;
            }

            return result;
        }



        public async Task<Result> GetUsers()
        {
            var userList = new List<UserResponse>();

            try
            {
                using OracleConnection conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                string sql = @"
                    SELECT USER_ID, EMPLOYEE_NO, EMPLOYEE_NAME, EMAIL, MOBILE_NO, ROLE, DEPARTMENT,
                           DESIGNATION, EMPLOYEE_TYPE, COMPANY, PROFILE_IMAGE, LAST_LOGIN,
                           LOGIN_ATTEMPT, IS_LOCKED, IS_ACTIVE, CREATED_BY, CREATED_DATE
                    FROM MOBAPP.RACE_USER_MASTER
                    ORDER BY USER_ID DESC";

                using OracleCommand cmd = new OracleCommand(sql, conn);
                cmd.BindByName = true;

                using OracleDataReader reader = (OracleDataReader)await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    userList.Add(new UserResponse
                    {
                        UserId = Convert.ToInt32(reader["USER_ID"]),
                        EmployeeNo = reader["EMPLOYEE_NO"]?.ToString() ?? string.Empty,
                        EmployeeName = reader["EMPLOYEE_NAME"]?.ToString() ?? string.Empty,
                        Email = reader["EMAIL"]?.ToString() ?? string.Empty,
                        MobileNo = reader["MOBILE_NO"] == DBNull.Value ? null : reader["MOBILE_NO"]?.ToString(),
                        Role = reader["ROLE"]?.ToString() ?? string.Empty,
                        Department = reader["DEPARTMENT"] == DBNull.Value ? null : reader["DEPARTMENT"]?.ToString(),
                        Designation = reader["DESIGNATION"] == DBNull.Value ? null : reader["DESIGNATION"]?.ToString(),
                        EmployeeType = reader["EMPLOYEE_TYPE"] == DBNull.Value ? null : reader["EMPLOYEE_TYPE"]?.ToString(),
                        Company = reader["COMPANY"] == DBNull.Value ? null : reader["COMPANY"]?.ToString(),
                        ProfileImage = reader["PROFILE_IMAGE"] == DBNull.Value ? null : reader["PROFILE_IMAGE"]?.ToString(),
                        LastLogin = reader["LAST_LOGIN"] == DBNull.Value ? null : Convert.ToDateTime(reader["LAST_LOGIN"]),
                        LoginAttempt = reader["LOGIN_ATTEMPT"] == DBNull.Value ? 0 : Convert.ToInt32(reader["LOGIN_ATTEMPT"]),
                        IsLocked = reader["IS_LOCKED"]?.ToString() ?? "N",
                        IsActive = reader["IS_ACTIVE"]?.ToString() ?? "Y",
                        CreatedBy = reader["CREATED_BY"] == DBNull.Value ? null : reader["CREATED_BY"]?.ToString(),
                        CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"])
                    });
                }

                return Result.Ok("Users retrieved successfully.", userList);
            }
            catch (Exception ex)
            {
                return Result.Fail($"Error fetching users: {ex.Message}");
            }
        }

        public async Task<Result> GetUserById(int userId)
        {
            try
            {
                using OracleConnection conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                string userSql = @"
                    SELECT USER_ID, EMPLOYEE_NO, EMPLOYEE_NAME, EMAIL, MOBILE_NO, ROLE, DEPARTMENT,
                           DESIGNATION, EMPLOYEE_TYPE, COMPANY, PROFILE_IMAGE, LAST_LOGIN,
                           LOGIN_ATTEMPT, IS_LOCKED, IS_ACTIVE, CREATED_BY, CREATED_DATE
                    FROM MOBAPP.RACE_USER_MASTER
                    WHERE USER_ID = :UserId";

                using OracleCommand userCmd = new OracleCommand(userSql, conn);
                userCmd.BindByName = true;
                userCmd.Parameters.Add(new OracleParameter("UserId", OracleDbType.Int32) { Value = userId });

                using OracleDataReader reader = (OracleDataReader)await userCmd.ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    return Result.Fail($"User with ID {userId} was not found.");
                }

                var user = new UserResponse
                {
                    UserId = Convert.ToInt32(reader["USER_ID"]),
                    EmployeeNo = reader["EMPLOYEE_NO"]?.ToString() ?? string.Empty,
                    EmployeeName = reader["EMPLOYEE_NAME"]?.ToString() ?? string.Empty,
                    Email = reader["EMAIL"]?.ToString() ?? string.Empty,
                    MobileNo = reader["MOBILE_NO"] == DBNull.Value ? null : reader["MOBILE_NO"]?.ToString(),
                    Role = reader["ROLE"]?.ToString() ?? string.Empty,
                    Department = reader["DEPARTMENT"] == DBNull.Value ? null : reader["DEPARTMENT"]?.ToString(),
                    Designation = reader["DESIGNATION"] == DBNull.Value ? null : reader["DESIGNATION"]?.ToString(),
                    EmployeeType = reader["EMPLOYEE_TYPE"] == DBNull.Value ? null : reader["EMPLOYEE_TYPE"]?.ToString(),
                    Company = reader["COMPANY"] == DBNull.Value ? null : reader["COMPANY"]?.ToString(),
                    ProfileImage = reader["PROFILE_IMAGE"] == DBNull.Value ? null : reader["PROFILE_IMAGE"]?.ToString(),
                    LastLogin = reader["LAST_LOGIN"] == DBNull.Value ? null : Convert.ToDateTime(reader["LAST_LOGIN"]),
                    LoginAttempt = reader["LOGIN_ATTEMPT"] == DBNull.Value ? 0 : Convert.ToInt32(reader["LOGIN_ATTEMPT"]),
                    IsLocked = reader["IS_LOCKED"]?.ToString() ?? "N",
                    IsActive = reader["IS_ACTIVE"]?.ToString() ?? "Y",
                    CreatedBy = reader["CREATED_BY"] == DBNull.Value ? null : reader["CREATED_BY"]?.ToString(),
                    CreatedDate = reader["CREATED_DATE"] == DBNull.Value ? null : Convert.ToDateTime(reader["CREATED_DATE"])
                };

                // Fetch distinct Page Rights mapped to user's Role
                string pageRightsSql = @"
                    SELECT DISTINCT PAGE_ID
                    FROM MOBAPP.RACE_ROLE_MAPPING
                    WHERE ROLE_NAME = :RoleName AND PAGE_ID IS NOT NULL AND IS_ACTIVE = 'Y'";

                using (OracleCommand pageCmd = new OracleCommand(pageRightsSql, conn))
                {
                    pageCmd.BindByName = true;
                    pageCmd.Parameters.Add(new OracleParameter("RoleName", OracleDbType.Varchar2) { Value = user.Role });

                    using OracleDataReader pageReader = (OracleDataReader)await pageCmd.ExecuteReaderAsync();
                    while (await pageReader.ReadAsync())
                    {
                        user.PageIds.Add(Convert.ToInt32(pageReader["PAGE_ID"]));
                    }
                }

                // Fetch distinct Department Rights mapped to user's Role
                string deptRightsSql = @"
                    SELECT DISTINCT DEPARTMENT_ID
                    FROM MOBAPP.RACE_ROLE_MAPPING
                    WHERE ROLE_NAME = :RoleName AND DEPARTMENT_ID IS NOT NULL AND IS_ACTIVE = 'Y'";

                using (OracleCommand deptCmd = new OracleCommand(deptRightsSql, conn))
                {
                    deptCmd.BindByName = true;
                    deptCmd.Parameters.Add(new OracleParameter("RoleName", OracleDbType.Varchar2) { Value = user.Role });

                    using OracleDataReader deptReader = (OracleDataReader)await deptCmd.ExecuteReaderAsync();
                    while (await deptReader.ReadAsync())
                    {
                        user.DepartmentIds.Add(Convert.ToInt32(deptReader["DEPARTMENT_ID"]));
                    }
                }

                return Result.Ok("User details retrieved successfully.", user);
            }
            catch (Exception ex)
            {
                return Result.Fail($"Error fetching user details: {ex.Message}");
            }
        }

        public async Task<Result> SaveUser(UserRequest request)
        {
            using OracleConnection conn = new OracleConnection(_connectionString);
            await conn.OpenAsync();
            using OracleTransaction tx = conn.BeginTransaction();

            try
            {
                if (request.UserId == 0)
                {
                    // Create New User Logic
                    if (string.IsNullOrWhiteSpace(request.Password))
                    {
                        return Result.Fail("Password is required for creating a new user.");
                    }

                    string passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

                    string insertUserSql = @"
                        INSERT INTO MOBAPP.RACE_USER_MASTER
                        (
                            EMPLOYEE_NO, EMPLOYEE_NAME, EMAIL, MOBILE_NO, PASSWORD_HASH, ROLE,
                            DEPARTMENT, DESIGNATION, EMPLOYEE_TYPE, COMPANY, PROFILE_IMAGE,
                            LOGIN_ATTEMPT, IS_LOCKED, IS_ACTIVE, CREATED_BY, CREATED_DATE
                        )
                        VALUES
                        (
                            :EmployeeNo, :EmployeeName, :Email, :MobileNo, :PasswordHash, :Role,
                            :Department, :Designation, :EmployeeType, :Company, :ProfileImage,
                            0, 'N', 'Y', :CreatedBy, SYSDATE
                        )";

                    using OracleCommand cmd = new OracleCommand(insertUserSql, conn);
                    cmd.Transaction = tx;
                    cmd.BindByName = true;

                    cmd.Parameters.Add(new OracleParameter("EmployeeNo", OracleDbType.Varchar2) { Value = request.EmployeeNo });
                    cmd.Parameters.Add(new OracleParameter("EmployeeName", OracleDbType.Varchar2) { Value = request.EmployeeName });
                    cmd.Parameters.Add(new OracleParameter("Email", OracleDbType.Varchar2) { Value = request.Email });
                    cmd.Parameters.Add(new OracleParameter("MobileNo", OracleDbType.Varchar2) { Value = (object?)request.MobileNo ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("PasswordHash", OracleDbType.Varchar2) { Value = passwordHash });
                    cmd.Parameters.Add(new OracleParameter("Role", OracleDbType.Varchar2) { Value = request.Role });
                    cmd.Parameters.Add(new OracleParameter("Department", OracleDbType.Varchar2) { Value = (object?)request.Department ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("Designation", OracleDbType.Varchar2) { Value = (object?)request.Designation ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("EmployeeType", OracleDbType.Varchar2) { Value = (object?)request.EmployeeType ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("Company", OracleDbType.Varchar2) { Value = (object?)request.Company ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("ProfileImage", OracleDbType.Varchar2) { Value = (object?)request.ProfileImage ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("CreatedBy", OracleDbType.Varchar2) { Value = request.CreatedBy });

                    await cmd.ExecuteNonQueryAsync();
                }
                else
                {
                    // Update Existing User Logic
                    string updateUserSql = @"
                        UPDATE MOBAPP.RACE_USER_MASTER
                        SET EMPLOYEE_NO = :EmployeeNo,
                            EMPLOYEE_NAME = :EmployeeName,
                            EMAIL = :Email,
                            MOBILE_NO = :MobileNo,
                            ROLE = :Role,
                            DEPARTMENT = :Department,
                            DESIGNATION = :Designation,
                            EMPLOYEE_TYPE = :EmployeeType,
                            COMPANY = :Company,
                            PROFILE_IMAGE = :ProfileImage,
                            UPDATED_BY = :UpdatedBy,
                            UPDATED_DATE = SYSDATE
                        WHERE USER_ID = :UserId";

                    using OracleCommand cmd = new OracleCommand(updateUserSql, conn);
                    cmd.Transaction = tx;
                    cmd.BindByName = true;

                    cmd.Parameters.Add(new OracleParameter("EmployeeNo", OracleDbType.Varchar2) { Value = request.EmployeeNo });
                    cmd.Parameters.Add(new OracleParameter("EmployeeName", OracleDbType.Varchar2) { Value = request.EmployeeName });
                    cmd.Parameters.Add(new OracleParameter("Email", OracleDbType.Varchar2) { Value = request.Email });
                    cmd.Parameters.Add(new OracleParameter("MobileNo", OracleDbType.Varchar2) { Value = (object?)request.MobileNo ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("Role", OracleDbType.Varchar2) { Value = request.Role });
                    cmd.Parameters.Add(new OracleParameter("Department", OracleDbType.Varchar2) { Value = (object?)request.Department ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("Designation", OracleDbType.Varchar2) { Value = (object?)request.Designation ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("EmployeeType", OracleDbType.Varchar2) { Value = (object?)request.EmployeeType ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("Company", OracleDbType.Varchar2) { Value = (object?)request.Company ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("ProfileImage", OracleDbType.Varchar2) { Value = (object?)request.ProfileImage ?? DBNull.Value });
                    cmd.Parameters.Add(new OracleParameter("UpdatedBy", OracleDbType.Varchar2) { Value = request.CreatedBy });
                    cmd.Parameters.Add(new OracleParameter("UserId", OracleDbType.Int32) { Value = request.UserId });

                    int rowsAffected = await cmd.ExecuteNonQueryAsync();
                    if (rowsAffected == 0)
                    {
                        await tx.RollbackAsync();
                        return Result.Fail($"User with ID {request.UserId} was not found.");
                    }
                }

                // Manage Role Mappings: Clear existing mappings for this Role
                string deleteRoleMappingSql = @"
                    DELETE FROM MOBAPP.RACE_ROLE_MAPPING
                    WHERE ROLE_NAME = :RoleName";

                using (OracleCommand deleteCmd = new OracleCommand(deleteRoleMappingSql, conn))
                {
                    deleteCmd.Transaction = tx;
                    deleteCmd.BindByName = true;
                    deleteCmd.Parameters.Add(new OracleParameter("RoleName", OracleDbType.Varchar2) { Value = request.Role });
                    await deleteCmd.ExecuteNonQueryAsync();
                }

                // Insert dynamic cross-join combinations of PAGE_ID and DEPARTMENT_ID
                string insertRoleMappingSql = @"
                    INSERT INTO MOBAPP.RACE_ROLE_MAPPING
                    (
                        ROLE_NAME, PAGE_ID, DEPARTMENT_ID, IS_ACTIVE, CREATED_BY, CREATED_DATE
                    )
                    VALUES
                    (
                        :RoleName, :PageId, :DepartmentId, 'Y', :CreatedBy, SYSDATE
                    )";

                var pages = request.PageIds != null && request.PageIds.Any() ? request.PageIds : new List<int> { 0 };
                var departments = request.DepartmentIds != null && request.DepartmentIds.Any() ? request.DepartmentIds : new List<int> { 0 };

                foreach (var pageId in pages)
                {
                    foreach (var deptId in departments)
                    {
                        using OracleCommand insertMapCmd = new OracleCommand(insertRoleMappingSql, conn);
                        insertMapCmd.Transaction = tx;
                        insertMapCmd.BindByName = true;

                        insertMapCmd.Parameters.Add(new OracleParameter("RoleName", OracleDbType.Varchar2) { Value = request.Role });
                        insertMapCmd.Parameters.Add(new OracleParameter("PageId", OracleDbType.Int32) { Value = pageId == 0 ? DBNull.Value : pageId });
                        insertMapCmd.Parameters.Add(new OracleParameter("DepartmentId", OracleDbType.Int32) { Value = deptId == 0 ? DBNull.Value : deptId });
                        insertMapCmd.Parameters.Add(new OracleParameter("CreatedBy", OracleDbType.Varchar2) { Value = request.CreatedBy });

                        await insertMapCmd.ExecuteNonQueryAsync();
                    }
                }

                await tx.CommitAsync();
                string successMessage = request.UserId == 0 ? "User created successfully." : "User updated successfully.";
                return Result.Ok(successMessage);
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                return Result.Fail($"Transaction failed while saving user: {ex.Message}");
            }
        }

        public async Task<Result> ResetPassword(ResetPasswordRequest request)
        {
            try
            {
                using OracleConnection conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                string passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

                string sql = @"
                    UPDATE MOBAPP.RACE_USER_MASTER
                    SET PASSWORD_HASH = :PasswordHash,
                        UPDATED_DATE = SYSDATE
                    WHERE USER_ID = :UserId";

                using OracleCommand cmd = new OracleCommand(sql, conn);
                cmd.BindByName = true;

                cmd.Parameters.Add(new OracleParameter("PasswordHash", OracleDbType.Varchar2) { Value = passwordHash });
                cmd.Parameters.Add(new OracleParameter("UserId", OracleDbType.Int32) { Value = request.UserId });

                int rowsAffected = await cmd.ExecuteNonQueryAsync();
                if (rowsAffected > 0)
                {
                    return Result.Ok("Password reset successfully.");
                }

                return Result.Fail($"User with ID {request.UserId} was not found.");
            }
            catch (Exception ex)
            {
                return Result.Fail($"Error resetting password: {ex.Message}");
            }
        }

        public async Task<Result> ChangeStatus(ChangeStatusRequest request)
        {
            try
            {
                using OracleConnection conn = new OracleConnection(_connectionString);
                await conn.OpenAsync();

                string sql = @"
                    UPDATE MOBAPP.RACE_USER_MASTER
                    SET IS_ACTIVE = :IsActive,
                        UPDATED_BY = :UpdatedBy,
                        UPDATED_DATE = SYSDATE
                    WHERE USER_ID = :UserId";

                using OracleCommand cmd = new OracleCommand(sql, conn);
                cmd.BindByName = true;

                cmd.Parameters.Add(new OracleParameter("IsActive", OracleDbType.Varchar2) { Value = request.IsActive });
                cmd.Parameters.Add(new OracleParameter("UpdatedBy", OracleDbType.Varchar2) { Value = request.UpdatedBy });
                cmd.Parameters.Add(new OracleParameter("UserId", OracleDbType.Int32) { Value = request.UserId });

                int rowsAffected = await cmd.ExecuteNonQueryAsync();
                if (rowsAffected > 0)
                {
                    return Result.Ok($"User status changed to '{request.IsActive}' successfully.");
                }

                return Result.Fail($"User with ID {request.UserId} was not found.");
            }
            catch (Exception ex)
            {
                return Result.Fail($"Error changing user status: {ex.Message}");
            }
        }
    }
}
